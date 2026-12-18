"""analyzeBoard from Python: the app's src/composables/analyzeBoard.js, run in Node.

The batch scripts use the same board analysis as the app, so a pattern found on the
server farm is the pattern the app explains in a player's own game. This starts
scripts/analyze-board-server.mjs once and asks it about positions, as the scripts ask
Stockfish:

    from analyze_board import AnalyzeBoard

    with AnalyzeBoard() as analyzer:
        facts = analyzer.analyze(fen)                    # everything
        quick = analyzer.analyze(fen, threats=False)     # skips the threat search (about 10x faster)
        tags = analyzer.detect(fen_before, "e2e4", ["d7d5", ...], {"cp": 250})   # a mistake's patterns
        facts["w"]["hanging"], facts["pins"], facts["b"]["king"]["backRankWeak"], ...

What the answer holds is described at the top of src/composables/analyzeBoard.js.
Needs Node 18 or later (node on the PATH, or node=... to name it). Each worker
process should have its own AnalyzeBoard.
"""

import json, os, subprocess

SERVER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "analyze-board-server.mjs")


class AnalyzeBoard:
    def __init__(self, node="node"):
        self.process = subprocess.Popen(
            [node, "--no-warnings", SERVER],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
        self.next_id = 0

    def analyze(self, fen, threats=True):
        return self._ask({"fen": fen, "options": {"threats": threats}})

    def detect(self, fen_before, move, line, score=None, fen_after=None):
        """The patterns that explain a mistake (src/composables/detectPatterns.js):
        move and line in UCI, score from the punisher's view ({"cp": n} or
        {"mate": n}) or None. Returns {"patterns": [...], "details": {...}}."""
        return self._ask({"op": "detect", "args": {"fenBefore": fen_before, "move": move, "line": line,
                                                   "score": score, "fenAfter": fen_after}})

    def _ask(self, request):
        self.next_id += 1
        request = {"id": self.next_id, **request}
        self.process.stdin.write(json.dumps(request) + "\n")
        self.process.stdin.flush()
        line = self.process.stdout.readline()
        if not line:
            raise RuntimeError("analyze-board-server stopped")
        answer = json.loads(line)
        if answer.get("id") != self.next_id:
            raise RuntimeError("analyze-board-server answered out of order")
        if "error" in answer:
            raise ValueError(answer["error"])
        return answer["result"]

    def close(self):
        if self.process.poll() is None:
            self.process.stdin.close()
            self.process.wait(timeout=10)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()
