// Campfire dock helper: puts a PC game's window "inside" Campfire. It takes the game window's border
// off, makes Campfire's window its owner (so it sits above Campfire, minimizes with it and stays out
// of the taskbar) and keeps it over a rectangle of Campfire's window. The game still runs as its own
// program, at full speed, with its own input: this only moves its window.
//
//   CampfireDock.exe        then one command per line on stdin; replies and events on stdout
//
//   find <pid>                          wait (up to 30 s) for that process's main window -> "found <hwnd>" | "notfound <pid>"
//   dock <hwnd> <owner> <x> <y> <w> <h> borderless, owned by <owner>, over that rectangle (physical screen pixels)
//   move <hwnd> <x> <y> <w> <h>         follow the rectangle
//   hide <hwnd> / show <hwnd>           out of sight (still running) / back
//   focus <hwnd>                        give it the keyboard
//   undock <hwnd>                       its own window again: border, size and place as before
//   (stdin closed)                      undock everything and exit
//
// Events: "gone <hwnd>" when a docked window closes; "error <text>" for a command that failed.
//
// Build (no SDK needed): %WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe
//   /nologo /optimize /platform:x64 /target:exe /out:CampfireDock.exe dock.cs
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

static class Program
{
    const int GWL_STYLE = -16, GWL_EXSTYLE = -20, GWLP_HWNDPARENT = -8;
    const long WS_CAPTION = 0x00C00000L, WS_THICKFRAME = 0x00040000L, WS_SYSMENU = 0x00080000L,
               WS_MINIMIZEBOX = 0x00020000L, WS_MAXIMIZEBOX = 0x00010000L, WS_POPUP = 0x80000000L,
               WS_EX_APPWINDOW = 0x00040000L, WS_EX_TOOLWINDOW = 0x00000080L, WS_EX_WINDOWEDGE = 0x00000100L,
               WS_EX_CLIENTEDGE = 0x00000200L, WS_EX_DLGMODALFRAME = 0x00000001L;
    const uint SWP_NOSIZE = 0x1, SWP_NOMOVE = 0x2, SWP_NOZORDER = 0x4, SWP_NOACTIVATE = 0x10, SWP_FRAMECHANGED = 0x20,
               SWP_SHOWWINDOW = 0x40, SWP_NOOWNERZORDER = 0x200;
    const int SW_HIDE = 0, SW_SHOWNA = 8, SW_RESTORE = 9;

    [StructLayout(LayoutKind.Sequential)] struct RECT { public int L, T, R, B; }
    delegate bool EnumProc(IntPtr hwnd, IntPtr lp);

    [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc cb, IntPtr lp);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h);
    [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint cmd);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
    [DllImport("user32.dll", EntryPoint = "GetWindowLongPtrW")] static extern IntPtr GetLong(IntPtr h, int i);
    [DllImport("user32.dll", EntryPoint = "SetWindowLongPtrW")] static extern IntPtr SetLong(IntPtr h, int i, IntPtr v);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int w, int cy, uint f);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr ctx);

    class Saved { public IntPtr Style, ExStyle, Owner; public RECT Rect; public bool Zoomed; }
    static readonly Dictionary<IntPtr, Saved> docked = new Dictionary<IntPtr, Saved>();
    static readonly object gate = new object();

    static void Say(string s) { lock (gate) { Console.Out.WriteLine(s); Console.Out.Flush(); } }

    static IntPtr MainWindowOf(uint pid)
    {
        IntPtr best = IntPtr.Zero; long bestArea = 0;
        EnumWindows((h, lp) =>
        {
            uint p; GetWindowThreadProcessId(h, out p);
            if (p != pid || !IsWindowVisible(h) || GetWindow(h, 4 /* GW_OWNER */) != IntPtr.Zero) return true;
            RECT r; GetWindowRect(h, out r);
            long area = (long)(r.R - r.L) * (r.B - r.T);
            if (area > bestArea) { bestArea = area; best = h; }
            return true;
        }, IntPtr.Zero);
        return bestArea >= 200 * 150 ? best : IntPtr.Zero;   // not a splash or a console
    }

    static void Dock(IntPtr h, IntPtr owner, int x, int y, int w, int ht)
    {
        if (!IsWindow(h)) throw new Exception("no such window");
        Saved s;
        if (!docked.TryGetValue(h, out s))
        {
            s = new Saved { Style = GetLong(h, GWL_STYLE), ExStyle = GetLong(h, GWL_EXSTYLE), Owner = GetLong(h, GWLP_HWNDPARENT), Zoomed = IsZoomed(h) };
            if (IsIconic(h) || s.Zoomed) ShowWindow(h, SW_RESTORE);
            GetWindowRect(h, out s.Rect);
            long st = (long)s.Style & ~(WS_CAPTION | WS_THICKFRAME | WS_SYSMENU | WS_MINIMIZEBOX | WS_MAXIMIZEBOX) | WS_POPUP;
            long ex = (long)s.ExStyle & ~(WS_EX_APPWINDOW | WS_EX_WINDOWEDGE | WS_EX_CLIENTEDGE | WS_EX_DLGMODALFRAME) | WS_EX_TOOLWINDOW;
            SetLong(h, GWL_STYLE, new IntPtr(st));
            SetLong(h, GWL_EXSTYLE, new IntPtr(ex));
            lock (gate) docked[h] = s;
        }
        SetLong(h, GWLP_HWNDPARENT, owner);
        SetWindowPos(h, IntPtr.Zero, x, y, w, ht, SWP_NOZORDER | SWP_NOOWNERZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED | SWP_SHOWWINDOW);
    }

    static void Undock(IntPtr h)
    {
        Saved s;
        lock (gate) { if (!docked.TryGetValue(h, out s)) return; docked.Remove(h); }
        if (!IsWindow(h)) return;
        SetLong(h, GWLP_HWNDPARENT, s.Owner);
        SetLong(h, GWL_STYLE, s.Style);
        SetLong(h, GWL_EXSTYLE, s.ExStyle);
        SetWindowPos(h, IntPtr.Zero, s.Rect.L, s.Rect.T, s.Rect.R - s.Rect.L, s.Rect.B - s.Rect.T,
            SWP_NOZORDER | SWP_NOOWNERZORDER | SWP_FRAMECHANGED | SWP_SHOWWINDOW);
        if (s.Zoomed) ShowWindow(h, 3 /* SW_MAXIMIZE */);
    }

    static IntPtr Hwnd(string s) { return new IntPtr(long.Parse(s)); }
    static int I(string s) { return int.Parse(s); }

    static int Main()
    {
        // Physical pixels, whatever the monitor's scaling: Campfire sends physical coordinates.
        try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { /* older Windows */ }

        // A docked window that closes (the game quit): say so.
        new Thread(() =>
        {
            while (true)
            {
                Thread.Sleep(500);
                List<IntPtr> gone = new List<IntPtr>();
                lock (gate) foreach (var h in docked.Keys) if (!IsWindow(h)) gone.Add(h);
                foreach (var h in gone) { lock (gate) docked.Remove(h); Say("gone " + h.ToInt64()); }
            }
        }) { IsBackground = true }.Start();

        string line;
        while ((line = Console.In.ReadLine()) != null)
        {
            string[] a = line.Trim().Split(' ');
            if (a.Length == 0 || a[0].Length == 0) continue;
            try
            {
                switch (a[0])
                {
                    case "find":
                    {
                        uint pid = uint.Parse(a[1]);
                        IntPtr h = IntPtr.Zero;
                        for (int i = 0; i < 120 && h == IntPtr.Zero; i++) { h = MainWindowOf(pid); if (h == IntPtr.Zero) Thread.Sleep(250); }
                        Say(h == IntPtr.Zero ? "notfound " + pid : "found " + h.ToInt64());
                        break;
                    }
                    case "dock": Dock(Hwnd(a[1]), Hwnd(a[2]), I(a[3]), I(a[4]), I(a[5]), I(a[6])); break;
                    case "move":
                        if (docked.ContainsKey(Hwnd(a[1])))
                            SetWindowPos(Hwnd(a[1]), IntPtr.Zero, I(a[2]), I(a[3]), I(a[4]), I(a[5]), SWP_NOZORDER | SWP_NOOWNERZORDER | SWP_NOACTIVATE);
                        break;
                    case "hide": ShowWindow(Hwnd(a[1]), SW_HIDE); break;
                    case "show": ShowWindow(Hwnd(a[1]), SW_SHOWNA); break;
                    case "focus": SetForegroundWindow(Hwnd(a[1])); break;
                    case "undock": Undock(Hwnd(a[1])); break;
                    default: Say("error unknown command " + a[0]); break;
                }
            }
            catch (Exception e) { Say("error " + a[0] + ": " + e.Message.Replace('\n', ' ')); }
        }
        List<IntPtr> all; lock (gate) all = new List<IntPtr>(docked.Keys);
        foreach (var h in all) Undock(h);
        return 0;
    }
}
