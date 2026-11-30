import argparse
import datetime
import os
import pathlib
import random
import subprocess


REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_LOG_FILE = REPO_ROOT / "data" / "activity.log"


def backfill(
    days: int = 365,
    empty_prob: float = 0.25,
    min_commits: int = 1,
    max_commits: int = 8,
    log_file: pathlib.Path = DEFAULT_LOG_FILE,
    push: bool = False,
) -> int:
    """Generate backdated commits in data/activity.log for the past `days` days."""
    log_file.parent.mkdir(parents=True, exist_ok=True)
    start = datetime.date.today() - datetime.timedelta(days=days)
    total_commits = 0

    for day_offset in range(days + 1):
        current_day = start + datetime.timedelta(days=day_offset)
        # Chance de dia vazio para manter contraste visual
        count = 0 if random.random() < empty_prob else random.randint(min_commits, max_commits)

        for i in range(count):
            dt_str = f"{current_day.isoformat()}T12:{i:02d}:00"
            with open(log_file, "a", encoding="utf-8") as f:
                f.write(f"{dt_str} - commit {i + 1}\n")

            env = os.environ.copy()
            env["GIT_AUTHOR_DATE"] = dt_str
            env["GIT_COMMITTER_DATE"] = dt_str

            subprocess.run(["git", "add", str(log_file)], check=True, cwd=REPO_ROOT, env=env)
            subprocess.run(
                ["git", "-c", "gc.auto=0", "commit", "-m", f"chore: log {dt_str}"],
                check=True,
                cwd=REPO_ROOT,
                env=env,
                stdout=subprocess.DEVNULL,
            )
            total_commits += 1

    if push:
        subprocess.run(["git", "push", "-u", "origin", "main"], check=True, cwd=REPO_ROOT)

    return total_commits


def main() -> None:
    parser = argparse.ArgumentParser(description="Gera commits retroativos em data/activity.log.")
    parser.add_argument("--days", type=int, default=365, help="Quantidade de dias para trás (padrão: 365)")
    parser.add_argument("--empty-prob", type=float, default=0.25, help="Probabilidade de dia vazio (padrão: 0.25)")
    parser.add_argument("--min-commits", type=int, default=1, help="Mínimo de commits por dia ativo (padrão: 1)")
    parser.add_argument("--max-commits", type=int, default=8, help="Máximo de commits por dia ativo (padrão: 8)")
    parser.add_argument("--push", action="store_true", help="Faz push para origin main ao finalizar")
    args = parser.parse_args()

    total = backfill(
        days=args.days,
        empty_prob=args.empty_prob,
        min_commits=args.min_commits,
        max_commits=args.max_commits,
        push=args.push,
    )
    print(f"Total de commits gerados: {total}")


if __name__ == "__main__":
    main()
