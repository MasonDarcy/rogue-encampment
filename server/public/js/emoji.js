/**
 * The emoji Campfire offers in the picker and for :shortcodes:. Each entry: [emoji, names...];
 * the first name is its :shortcode:, the rest are extra search words.
 */
export const CATEGORIES = [
  ['Smileys', '😀', `
😀 grinning smile happy|😃 smiley happy|😄 smile happy|😁 grin|😆 laughing lol|😅 sweat_smile|🤣 rofl rolling|😂 joy lol tears laugh|🙂 slight_smile|🙃 upside_down|😉 wink|😊 blush|😇 innocent halo angel|🥰 smiling_hearts love|😍 heart_eyes love|🤩 star_struck|😘 kiss|😋 yum|😛 tongue|😜 stuck_out_tongue_winking_eye crazy|🤪 zany|😝 squint_tongue|🤑 money_mouth|🤗 hug hugging|🤭 hand_over_mouth oops|🤫 shush quiet|🤔 thinking hmm|🤐 zipper_mouth|🤨 raised_eyebrow sus|😐 neutral|😑 expressionless|😶 no_mouth|😏 smirk|😒 unamused|🙄 eye_roll rolling_eyes|😬 grimace|😮‍💨 exhale|🤥 lying|😌 relieved|😔 pensive|😪 sleepy|🤤 drool|😴 sleeping zzz|😷 mask sick|🤒 thermometer sick|🤕 bandage hurt|🤢 nauseated|🤮 vomit|🤧 sneeze|🥵 hot|🥶 cold freezing|🥴 woozy drunk|😵 dizzy|🤯 exploding_head mind_blown|🤠 cowboy|🥳 party|😎 sunglasses cool|🤓 nerd|🧐 monocle|😕 confused|😟 worried|🙁 slight_frown|☹️ frown|😮 open_mouth wow|😯 hushed|😲 astonished|😳 flushed|🥺 pleading puppy|😦 frowning|😧 anguished|😨 fearful|😰 anxious|😥 sad_relieved|😢 cry tear|😭 sob crying|😱 scream|😖 confounded|😣 persevere|😞 disappointed|😓 sweat|😩 weary|😫 tired|🥱 yawn|😤 triumph huff|😡 rage angry|😠 angry mad|🤬 cursing swearing|😈 smiling_imp devil|👿 imp|💀 skull dead|☠️ skull_crossbones|💩 poop|🤡 clown|👹 ogre|👺 goblin|👻 ghost|👽 alien|👾 space_invader game|🤖 robot`],
  ['Gestures', '👍', `
👍 thumbsup +1 yes like|👎 thumbsdown -1 no|👌 ok_hand|🤌 pinched_fingers|✌️ v peace victory|🤞 crossed_fingers luck|🤟 love_you|🤘 metal rock|🤙 call_me shaka|👈 point_left|👉 point_right|👆 point_up|👇 point_down|☝️ index_up|✋ raised_hand|🤚 raised_back_of_hand|🖐️ hand_splayed|🖖 vulcan|👋 wave hello bye|👏 clap|🙌 raised_hands praise|👐 open_hands|🤲 palms_up|🤝 handshake deal|🙏 pray please thanks|✍️ writing|💪 muscle strong flex|🦾 mechanical_arm|🫡 salute|🫶 heart_hands|👀 eyes look|👁️ eye|🧠 brain|🫠 melting|🗿 moai stone`],
  ['Hearts', '❤️', `
❤️ heart love red|🧡 orange_heart|💛 yellow_heart|💚 green_heart|💙 blue_heart|💜 purple_heart|🖤 black_heart|🤍 white_heart|🤎 brown_heart|💔 broken_heart|❤️‍🔥 heart_on_fire|💕 two_hearts|💞 revolving_hearts|💓 heartbeat|💗 heartpulse|💖 sparkling_heart|💘 cupid|💝 gift_heart|💯 100 hundred perfect|💢 anger|💥 boom collision|💫 dizzy_star|💦 sweat_drops|💨 dash|🕳️ hole|💬 speech|💭 thought|💤 zzz sleep`],
  ['People', '🧙', `
👶 baby|🧒 child|👦 boy|👧 girl|🧑 person|👨 man|👩 woman|🧓 older_person|👴 old_man|👵 old_woman|🧙 mage wizard|🧝 elf|🧛 vampire|🧟 zombie|🧞 genie|🧜 merperson|🧚 fairy|👼 angel|🎅 santa|🦸 superhero|🦹 supervillain|🥷 ninja|🤴 prince|👸 princess|🤵 tuxedo|👰 bride|🕺 dancer dance|💃 dancing|🏃 runner run|🚶 walking|🧘 yoga|🛌 bed|👯 bunny_dancers|🗣️ speaking|👤 silhouette|👥 silhouettes`],
  ['Animals', '🐶', `
🐶 dog puppy|🐱 cat kitty|🐭 mouse|🐹 hamster|🐰 rabbit bunny|🦊 fox|🐻 bear|🐼 panda|🐨 koala|🐯 tiger|🦁 lion|🐮 cow|🐷 pig|🐸 frog|🐵 monkey|🙈 see_no_evil|🙉 hear_no_evil|🙊 speak_no_evil|🐔 chicken|🐧 penguin|🐦 bird|🐤 chick|🦆 duck|🦅 eagle|🦉 owl|🦇 bat|🐺 wolf|🐗 boar|🐴 horse|🦄 unicorn|🐝 bee|🐛 bug|🦋 butterfly|🐌 snail|🐞 ladybug|🐜 ant|🕷️ spider|🦂 scorpion|🐢 turtle|🐍 snake|🦎 lizard|🦖 t_rex dinosaur|🐙 octopus|🦑 squid|🦀 crab|🐠 fish|🐬 dolphin|🐳 whale|🦈 shark|🐊 crocodile|🐘 elephant|🦒 giraffe|🐐 goat|🐉 dragon|🌵 cactus|🌲 tree|🍀 four_leaf_clover luck|🍁 maple_leaf|🍄 mushroom|🌸 cherry_blossom|🌹 rose|🌻 sunflower|🌷 tulip`],
  ['Food', '🍕', `
🍎 apple|🍊 orange|🍋 lemon|🍌 banana|🍉 watermelon|🍇 grapes|🍓 strawberry|🍒 cherries|🍑 peach|🥭 mango|🍍 pineapple|🥥 coconut|🥑 avocado|🍆 eggplant|🥔 potato|🥕 carrot|🌽 corn|🌶️ hot_pepper spicy|🥦 broccoli|🍞 bread|🥐 croissant|🥨 pretzel|🧀 cheese|🥚 egg|🍳 cooking|🥞 pancakes|🥓 bacon|🍗 drumstick|🍖 meat|🌭 hotdog|🍔 burger hamburger|🍟 fries|🍕 pizza|🌮 taco|🌯 burrito|🥗 salad|🍝 spaghetti|🍜 ramen|🍣 sushi|🍱 bento|🍤 shrimp|🍙 rice_ball|🍦 ice_cream|🍩 doughnut donut|🍪 cookie|🎂 birthday cake|🍰 cake|🧁 cupcake|🍫 chocolate|🍬 candy|🍭 lollipop|🍿 popcorn|🧂 salt|☕ coffee|🍵 tea|🧃 juice|🥤 soda|🍺 beer|🍻 beers cheers|🍷 wine|🥃 whisky|🍸 cocktail|🧉 mate`],
  ['Activities', '🎮', `
🎮 video_game controller gaming|🕹️ joystick arcade|🎲 dice game|♟️ chess|🧩 puzzle|🎯 dart bullseye|🎳 bowling|🏆 trophy win|🥇 first_place gold|🥈 second_place|🥉 third_place|🏅 medal|⚽ soccer football|🏀 basketball|🏈 american_football|⚾ baseball|🎾 tennis|🏐 volleyball|🏓 ping_pong|🥊 boxing|🥋 martial_arts|⛳ golf|🎣 fishing|🎿 ski|🛹 skateboard|🏋️ weight_lifting|🚴 bike|🏊 swimming|🎤 microphone karaoke|🎧 headphones|🎸 guitar|🎹 piano|🥁 drum|🎺 trumpet|🎻 violin|🎨 art paint|🎬 clapper film|🎭 theater|🎪 circus|🎟️ ticket|🎉 tada party celebrate|🎊 confetti|🎈 balloon|🎁 gift present|🪄 magic_wand|🔮 crystal_ball`],
  ['Travel', '🔥', `
🔥 fire lit flame campfire|✨ sparkles|⭐ star|🌟 glowing_star|⚡ zap lightning|☀️ sun|🌙 moon night|🌈 rainbow|☁️ cloud|🌧️ rain|⛈️ storm|❄️ snowflake|☃️ snowman|🌊 wave ocean|💧 droplet|🌍 earth globe|🌋 volcano|🏔️ mountain|🏕️ camping tent|🏖️ beach|🏝️ island|🏠 house home|🏰 castle|⛺ tent|🌃 night_city|🚗 car|🏎️ race_car|🚓 police|🚑 ambulance|🚒 fire_engine|🚌 bus|🚂 train|✈️ airplane|🚀 rocket|🛸 ufo|⛵ sailboat|🚲 bicycle|🛴 scooter|🗺️ map|🧭 compass|⏰ alarm clock|⌛ hourglass|🌌 milky_way`],
  ['Objects', '💡', `
💡 bulb idea|🔦 flashlight|🕯️ candle|💰 money_bag|💵 dollar money|💎 gem diamond|🔑 key|🗝️ old_key|🔒 lock|🔓 unlock|🔨 hammer|🪓 axe|⛏️ pick|🗡️ dagger|⚔️ swords crossed_swords|🛡️ shield|🏹 bow_and_arrow|🧨 firecracker|💣 bomb|🔫 water_pistol|🧪 test_tube|🔭 telescope|📱 phone|💻 laptop computer|🖥️ desktop|⌨️ keyboard|🖱️ mouse_computer|💾 floppy save|📷 camera|📺 tv|📻 radio|🔊 loud_sound|🔇 mute|📢 loudspeaker|🔔 bell|📌 pin pushpin|📎 paperclip|✏️ pencil|📝 memo note|📅 calendar|📈 chart_up stonks|📉 chart_down|📦 package box|📚 books|📖 book|🧾 receipt|🛒 cart|👑 crown king|🎩 top_hat|👓 glasses|🧢 cap|👟 shoe sneaker`],
  ['Symbols', '✅', `
✅ check white_check_mark yes done|☑️ ballot_box_with_check|✔️ heavy_check_mark|❌ x no cross|❎ negative_squared_cross|⭕ o circle|🚫 no_entry_sign forbidden|⛔ no_entry|⚠️ warning|❓ question|❔ grey_question|❗ exclamation|‼️ bangbang|⁉️ interrobang|💲 heavy_dollar|♻️ recycle|🔁 repeat|🔄 arrows_counterclockwise|➕ plus heavy_plus|➖ minus|➗ divide|✖️ multiply|🆗 ok|🆕 new|🆒 cool_button|🆙 up|🔝 top|🔜 soon|🔚 end|⬆️ arrow_up|⬇️ arrow_down|⬅️ arrow_left|➡️ arrow_right|↩️ leftwards_arrow|🔺 red_triangle|🔴 red_circle|🟠 orange_circle|🟡 yellow_circle|🟢 green_circle|🔵 blue_circle|🟣 purple_circle|⚫ black_circle|⚪ white_circle|🟥 red_square|🟩 green_square|🟦 blue_square|▶️ play|⏸️ pause|⏹️ stop|⏭️ next_track|🎵 music note|🎶 notes|🏁 checkered_flag finish|🚩 red_flag|🏳️ white_flag|🏴‍☠️ pirate_flag|🇨🇦 canada flag_ca|🇺🇸 usa flag_us|🇬🇧 uk flag_gb|🇯🇵 japan flag_jp`],
];

/** [{ emoji, name, words }] */
export const ALL = [];
for (const [cat, , list] of CATEGORIES) {
  for (const item of list.trim().split('|')) {
    const [emoji, name, ...rest] = item.trim().split(/\s+/);
    if (!emoji || !name) continue;
    ALL.push({ emoji, name, words: [name, ...rest].join(' ').replace(/_/g, ' '), cat });
  }
}
const BY_NAME = new Map();
for (const e of ALL) for (const n of e.words.split(' ')) { const k = n.toLowerCase(); if (!BY_NAME.has(k)) BY_NAME.set(k, e.emoji); }
for (const e of ALL) BY_NAME.set(e.name, e.emoji); // the real shortcode always wins

/** :name: -> emoji (by its shortcode, or a search word that is unique enough). */
export const emojiFor = (name) => BY_NAME.get(String(name).toLowerCase()) ?? null;

/** Emoji whose names start with (or contain) the query, best first. */
export function searchEmoji(q, limit = 60) {
  q = q.toLowerCase().replace(/^:/, '').replace(/_/g, ' ').trim();
  if (!q) return ALL.slice(0, limit);
  const starts = [], contains = [];
  for (const e of ALL) {
    if (e.name.startsWith(q.replace(/ /g, '_')) || e.words.split(' ').some((w) => w.startsWith(q))) starts.push(e);
    else if (e.words.includes(q)) contains.push(e);
  }
  const key = q.replace(/ /g, '_');
  const rank = (e) => (e.name === key ? 0 : e.name.startsWith(key) ? 1 : 2);
  starts.sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length); // closest, then shortest name
  return [...starts, ...contains].slice(0, limit);
}

/** Replace finished :shortcodes: in text with emoji, leaving `code` alone. */
export function replaceShortcodes(text) {
  return text.split(/(```[\s\S]*?```|`[^`\n]*`)/).map((part, i) => (i % 2 ? part : part.replace(/:([a-z0-9_+-]{2,32}):/gi, (m, n) => emojiFor(n) ?? m))).join('');
}

/** True when a message is only emoji (shown big, like Discord). */
const ONLY_EMOJI = /^(?:\s|\p{Regional_Indicator}|\p{Extended_Pictographic}|\p{Emoji_Modifier}|️|‍|[#*0-9]️?⃣)+$/u;
export function isOnlyEmoji(text) {
  const t = String(text ?? '').trim();
  if (!t || !ONLY_EMOJI.test(t) || /^[\s#*0-9]+$/.test(t)) return false;
  return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(t.replace(/\s/g, ''))].length <= 27;
}

// Recently used, for the top of the picker.
const RECENT = 'campfire.emoji.recent';
export const recentEmoji = () => { try { return JSON.parse(localStorage.getItem(RECENT) || '[]'); } catch { return []; } };
export function noteEmoji(e) {
  const list = [e, ...recentEmoji().filter((x) => x !== e)].slice(0, 24);
  localStorage.setItem(RECENT, JSON.stringify(list));
}
