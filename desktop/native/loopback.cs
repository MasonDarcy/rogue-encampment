// Campfire loopback helper: records what this PC plays EXCEPT one process tree (Campfire
// itself), so streaming "computer audio" never sends friends their own voices back.
//
//   CampfireLoopback.exe <pid> [exclude|include]
//
// Writes 48 kHz stereo float32 PCM to stdout until stdin closes or the pipe breaks. Uses
// Windows' process loopback (Windows 10 2004+). Exit code 2 = not supported here.
//
// Build (no SDK needed): %WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe
//   /nologo /optimize /platform:x64 /target:exe /out:CampfireLoopback.exe loopback.cs
using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;

static class Program
{
    const int VT_BLOB = 65;
    const uint AUDCLNT_STREAMFLAGS_LOOPBACK = 0x00020000;
    const uint AUDCLNT_STREAMFLAGS_AUTOCONVERTPCM = 0x80000000;
    const uint AUDCLNT_STREAMFLAGS_SRC_DEFAULT_QUALITY = 0x08000000;
    const uint AUDCLNT_BUFFERFLAGS_SILENT = 0x2;

    [StructLayout(LayoutKind.Sequential)]
    struct ActivationParams { public int ActivationType; public uint TargetProcessId; public int LoopbackMode; }

    [StructLayout(LayoutKind.Explicit, Size = 24)]
    struct PropVariant { [FieldOffset(0)] public short vt; [FieldOffset(8)] public uint cbSize; [FieldOffset(16)] public IntPtr pBlobData; }

    [StructLayout(LayoutKind.Sequential, Pack = 2)]
    struct WaveFormatEx { public ushort wFormatTag, nChannels; public uint nSamplesPerSec, nAvgBytesPerSec; public ushort nBlockAlign, wBitsPerSample, cbSize; }

    [ComImport, Guid("72A22D78-CDE4-431D-B8CC-843A71199B6D"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IActivateAudioInterfaceAsyncOperation
    {
        void GetActivateResult(out int activateResult, [MarshalAs(UnmanagedType.IUnknown)] out object activatedInterface);
    }

    [ComImport, Guid("41D949AB-9862-444A-80F6-C261334DA5EB"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IActivateAudioInterfaceCompletionHandler
    {
        void ActivateCompleted(IActivateAudioInterfaceAsyncOperation op);
    }

    [ComImport, Guid("94ea2b94-e9cc-49e0-c0ff-ee64ca8f5b90"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAgileObject { }

    [ComImport, Guid("1CB9AD4C-DBFA-4c32-B178-C2F568A703B2"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAudioClient
    {
        [PreserveSig] int Initialize(int shareMode, uint streamFlags, long bufferDuration, long periodicity, IntPtr format, IntPtr sessionGuid);
        [PreserveSig] int GetBufferSize(out uint frames);
        [PreserveSig] int GetStreamLatency(out long latency);
        [PreserveSig] int GetCurrentPadding(out uint padding);
        [PreserveSig] int IsFormatSupported(int shareMode, IntPtr format, IntPtr closest);
        [PreserveSig] int GetMixFormat(out IntPtr format);
        [PreserveSig] int GetDevicePeriod(out long def, out long min);
        [PreserveSig] int Start();
        [PreserveSig] int Stop();
        [PreserveSig] int Reset();
        [PreserveSig] int SetEventHandle(IntPtr handle);
        [PreserveSig] int GetService([MarshalAs(UnmanagedType.LPStruct)] Guid iid, [MarshalAs(UnmanagedType.IUnknown)] out object service);
    }

    [ComImport, Guid("C8ADBD64-E71E-48a0-A4DE-185C395CD317"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAudioCaptureClient
    {
        [PreserveSig] int GetBuffer(out IntPtr data, out uint frames, out uint flags, out ulong devicePosition, out ulong qpcPosition);
        [PreserveSig] int ReleaseBuffer(uint frames);
        [PreserveSig] int GetNextPacketSize(out uint frames);
    }

    class Handler : IActivateAudioInterfaceCompletionHandler, IAgileObject
    {
        public readonly ManualResetEvent Done = new ManualResetEvent(false);
        public int Result = -1;
        public object Client;
        public void ActivateCompleted(IActivateAudioInterfaceAsyncOperation op)
        {
            object iface;
            op.GetActivateResult(out Result, out iface);
            Client = iface;
            Done.Set();
        }
    }

    [DllImport("Mmdevapi.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
    static extern int ActivateAudioInterfaceAsync(string deviceInterfacePath, [MarshalAs(UnmanagedType.LPStruct)] Guid riid,
        IntPtr activationParams, IActivateAudioInterfaceCompletionHandler handler, out IActivateAudioInterfaceAsyncOperation op);

    [MTAThread]
    static int Main(string[] args)
    {
        uint pid;
        if (args.Length < 1 || !uint.TryParse(args[0], out pid)) { Console.Error.WriteLine("usage: CampfireLoopback <pid> [exclude|include]"); return 1; }
        bool include = args.Length > 1 && args[1] == "include";

        var ap = new ActivationParams { ActivationType = 1 /* PROCESS_LOOPBACK */, TargetProcessId = pid, LoopbackMode = include ? 0 : 1 };
        IntPtr apPtr = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(ActivationParams)));
        Marshal.StructureToPtr(ap, apPtr, false);
        var pv = new PropVariant { vt = VT_BLOB, cbSize = (uint)Marshal.SizeOf(typeof(ActivationParams)), pBlobData = apPtr };
        IntPtr pvPtr = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(PropVariant)));
        Marshal.StructureToPtr(pv, pvPtr, false);

        var handler = new Handler();
        IActivateAudioInterfaceAsyncOperation op;
        int hr = ActivateAudioInterfaceAsync("VAD\\Process_Loopback", typeof(IAudioClient).GUID, pvPtr, handler, out op);
        if (hr != 0) { Console.Error.WriteLine("activate failed 0x" + hr.ToString("X8")); return 2; }
        if (!handler.Done.WaitOne(5000) || handler.Result != 0 || handler.Client == null)
        {
            Console.Error.WriteLine("activation result 0x" + handler.Result.ToString("X8"));
            return 2;
        }
        var client = (IAudioClient)handler.Client;

        var fmt = new WaveFormatEx { wFormatTag = 3 /* IEEE float */, nChannels = 2, nSamplesPerSec = 48000, nAvgBytesPerSec = 48000 * 8, nBlockAlign = 8, wBitsPerSample = 32, cbSize = 0 };
        IntPtr fmtPtr = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(WaveFormatEx)));
        Marshal.StructureToPtr(fmt, fmtPtr, false);
        hr = client.Initialize(0 /* shared */, AUDCLNT_STREAMFLAGS_LOOPBACK | AUDCLNT_STREAMFLAGS_AUTOCONVERTPCM | AUDCLNT_STREAMFLAGS_SRC_DEFAULT_QUALITY, 2000000 /* 200 ms */, 0, fmtPtr, IntPtr.Zero);
        if (hr != 0) { Console.Error.WriteLine("initialize failed 0x" + hr.ToString("X8")); return 2; }
        object svc;
        hr = client.GetService(typeof(IAudioCaptureClient).GUID, out svc);
        if (hr != 0) { Console.Error.WriteLine("capture client failed 0x" + hr.ToString("X8")); return 2; }
        var capture = (IAudioCaptureClient)svc;
        hr = client.Start();
        if (hr != 0) { Console.Error.WriteLine("start failed 0x" + hr.ToString("X8")); return 2; }
        Console.Error.WriteLine("ready");

        // Stop when Campfire closes our stdin (or dies).
        bool running = true;
        var watcher = new Thread(() => { try { Console.OpenStandardInput().Read(new byte[1], 0, 1); } catch { } running = false; });
        watcher.IsBackground = true;
        watcher.Start();

        Stream stdout = Console.OpenStandardOutput();
        byte[] buf = new byte[48000 * 8];
        try
        {
            while (running)
            {
                uint packet;
                capture.GetNextPacketSize(out packet);
                if (packet == 0) { Thread.Sleep(5); continue; }
                while (packet > 0)
                {
                    IntPtr data; uint frames, flags; ulong dp, qp;
                    if (capture.GetBuffer(out data, out frames, out flags, out dp, out qp) != 0) break;
                    int bytes = (int)frames * 8;
                    if (bytes > buf.Length) buf = new byte[bytes];
                    if ((flags & AUDCLNT_BUFFERFLAGS_SILENT) != 0) Array.Clear(buf, 0, bytes); else Marshal.Copy(data, buf, 0, bytes);
                    capture.ReleaseBuffer(frames);
                    stdout.Write(buf, 0, bytes);
                    capture.GetNextPacketSize(out packet);
                }
                stdout.Flush();
            }
        }
        catch (IOException) { /* Campfire went away */ }
        client.Stop();
        return 0;
    }
}
