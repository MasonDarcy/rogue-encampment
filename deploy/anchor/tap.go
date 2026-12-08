package main

// Campfire tap: a read-only feed of what's happening on this server, for Campfire's Hyrule
// Tracker on the same machine. It listens on 127.0.0.1 only (never reachable by players),
// sends a snapshot of every room when a reader connects, then one JSON line per event:
//
//   {"ev":"room","room":"<id>","state":{room settings},"clients":[client states],"teams":[{"id","state","queue"}]}
//   {"ev":"clients","room":"<id>","clients":[client states]}        someone joined, left or changed
//   {"ev":"packet","room":"<id>","clientId":N,"type":"GIVE_ITEM",...,"packet":{...}}
//
// Only game-progress packets are passed on (items, checks, saves, dungeon items, completion),
// never positions or sounds. Readers that fall behind miss events rather than slow the game.

import (
	"bufio"
	"log"
	"net"
	"os"
	"sync"

	"github.com/tidwall/gjson"
	"github.com/tidwall/sjson"
)

var tapTypes = map[string]bool{
	"UPDATE_CLIENT_STATE":  true,
	"UPDATE_TEAM_STATE":    true,
	"GIVE_ITEM":            true,
	"SET_CHECK_STATUS":     true,
	"UPDATE_DUNGEON_ITEMS": true,
	"GAME_COMPLETE":        true,
	"ENTRANCE_DISCOVERED":  true,
	"UPDATE_ROOM_STATE":    true,
}

type tapHub struct {
	mu     sync.Mutex
	subs   map[chan string]struct{}
	server *Server
}

var tap = &tapHub{subs: map[chan string]struct{}{}}

func (t *tapHub) start(s *Server) {
	t.server = s
	addr := os.Getenv("ANCHOR_TAP")
	if addr == "" {
		addr = "127.0.0.1:43384"
	}
	if addr == "off" {
		return
	}
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		log.Println("Campfire tap not started:", err)
		return
	}
	log.Println("Campfire tap on", addr)
	go func() {
		for {
			conn, err := ln.Accept()
			if err != nil {
				return
			}
			go t.serve(conn)
		}
	}()
}

func (t *tapHub) serve(conn net.Conn) {
	defer conn.Close()
	ch := make(chan string, 4096)
	// Snapshot first, then live events: register before snapshotting so nothing is missed.
	t.mu.Lock()
	t.subs[ch] = struct{}{}
	t.mu.Unlock()
	defer func() {
		t.mu.Lock()
		delete(t.subs, ch)
		t.mu.Unlock()
	}()

	w := bufio.NewWriterSize(conn, 64*1024)
	t.server.rooms.Range(func(_, value interface{}) bool {
		w.WriteString(roomSnapshot(value.(*Room)) + "\n")
		return true
	})
	if w.Flush() != nil {
		return
	}
	// The reader never sends anything; a read error means it went away.
	go func() {
		buf := make([]byte, 64)
		for {
			if _, err := conn.Read(buf); err != nil {
				conn.Close()
				return
			}
		}
	}()
	for line := range ch {
		if _, err := w.WriteString(line + "\n"); err != nil {
			return
		}
		if len(ch) == 0 && w.Flush() != nil {
			return
		}
	}
}

func (t *tapHub) emit(line string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	for ch := range t.subs {
		select {
		case ch <- line:
		default: // reader too slow: drop rather than block the game
		}
	}
}

func (t *tapHub) active() bool {
	t.mu.Lock()
	defer t.mu.Unlock()
	return len(t.subs) > 0
}

func clientStates(r *Room) string {
	out := "[]"
	i := 0
	r.clients.Range(func(_, value interface{}) bool {
		c := value.(*Client)
		c.mu.Lock()
		state := c.state
		c.mu.Unlock()
		if state == "" {
			state = "{}"
		}
		state, _ = sjson.Set(state, "clientId", c.id)
		out, _ = sjson.SetRaw(out, itoa(i), state)
		i++
		return true
	})
	return out
}

func roomSnapshot(r *Room) string {
	line := `{"ev":"room"}`
	line, _ = sjson.Set(line, "room", r.id)
	r.mu.Lock()
	if r.state != "" {
		line, _ = sjson.SetRaw(line, "state", r.state)
	}
	r.mu.Unlock()
	line, _ = sjson.SetRaw(line, "clients", clientStates(r))
	teams := "[]"
	i := 0
	r.teams.Range(func(_, value interface{}) bool {
		tm := value.(*Team)
		tm.mu.Lock()
		team := `{}`
		team, _ = sjson.Set(team, "id", tm.id)
		if tm.state != "" {
			team, _ = sjson.SetRaw(team, "state", tm.state)
		}
		queue := "[]"
		for j, p := range tm.queue {
			if gjson.Valid(p) {
				queue, _ = sjson.SetRaw(queue, itoa(j), p)
			}
		}
		team, _ = sjson.SetRaw(team, "queue", queue)
		tm.mu.Unlock()
		teams, _ = sjson.SetRaw(teams, itoa(i), team)
		i++
		return true
	})
	line, _ = sjson.SetRaw(line, "teams", teams)
	return line
}

// tapClients: someone joined, left or changed their state in this room.
func tapClients(r *Room) {
	if !tap.active() {
		return
	}
	line := `{"ev":"clients"}`
	line, _ = sjson.Set(line, "room", r.id)
	line, _ = sjson.SetRaw(line, "clients", clientStates(r))
	tap.emit(line)
}

// tapPacket: a game-progress packet from a client.
func tapPacket(c *Client, packetType string, packet string) {
	if !tapTypes[packetType] || !tap.active() {
		return
	}
	line := `{"ev":"packet"}`
	line, _ = sjson.Set(line, "room", c.room.id)
	line, _ = sjson.Set(line, "clientId", c.id)
	line, _ = sjson.Set(line, "type", packetType)
	line, _ = sjson.SetRaw(line, "packet", packet)
	tap.emit(line)
}

// listenAddr: where players connect. ANCHOR_LISTEN overrides the usual ":43383" (e.g. a
// loopback-only test copy).
func listenAddr() string {
	if a := os.Getenv("ANCHOR_LISTEN"); a != "" {
		return a
	}
	return ":43383"
}

func itoa(i int) string {
	if i == 0 {
		return "0"
	}
	var b [20]byte
	n := len(b)
	for i > 0 {
		n--
		b[n] = byte('0' + i%10)
		i /= 10
	}
	return string(b[n:])
}
