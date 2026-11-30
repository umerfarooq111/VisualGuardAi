"""Stream frames to FFmpeg: browser-friendly H.264, optional original audio."""
import subprocess
from pathlib import Path
import imageio_ffmpeg


class VideoWriter:
    def __init__(self, path, width, height, fps, audio_source=None):
        self.path = Path(path)
        self.log_path = self.path.with_suffix(".ffmpeg.log")
        self.log = self.log_path.open("wb")
        command = [imageio_ffmpeg.get_ffmpeg_exe(), "-hide_banner", "-loglevel", "error",
                   "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{width}x{height}",
                   "-r", str(fps), "-i", "pipe:0"]
        if audio_source is not None:
            command += ["-i", str(audio_source), "-map", "0:v:0", "-map", "1:a:0?",
                        "-c:a", "aac", "-b:a", "192k", "-af", "apad", "-shortest"]
        else:
            command += ["-an"]
        # yuv420p requires even dimensions. At most one black edge pixel is added.
        command += ["-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264",
                    "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
                    "-threads", "2", "-movflags", "+faststart", str(self.path)]
        try:
            self.process = subprocess.Popen(command, stdin=subprocess.PIPE, stderr=self.log,
                                            stdout=subprocess.DEVNULL)
        except Exception:
            self.log.close()
            raise

    def write(self, frame):
        try:
            self.process.stdin.write(frame.tobytes())
        except BrokenPipeError as error:
            raise RuntimeError(f"Video encoder failed. See {self.log_path}") from error

    def close(self, abort=False):
        if abort and self.process.poll() is None:
            self.process.terminate()
        try:
            self.process.stdin.close()
        except BrokenPipeError:
            pass
        try:
            code = self.process.wait(timeout=120)
        except subprocess.TimeoutExpired:
            self.process.kill()
            self.process.wait()
            raise RuntimeError(f"Video encoder timed out. See {self.log_path}")
        finally:
            self.log.close()
        if code and not abort:
            raise RuntimeError(f"Video encoder failed (exit {code}). See {self.log_path}")
