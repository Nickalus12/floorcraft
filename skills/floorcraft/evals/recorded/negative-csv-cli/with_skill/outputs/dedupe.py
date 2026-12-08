import csv
import sys


def main(path, key):
    seen = set()
    kept = []
    with open(path, newline="") as handle:
        reader = csv.DictReader(handle)
        fields = reader.fieldnames
        for row in reader:
            if row[key] in seen:
                continue
            seen.add(row[key])
            kept.append(row)
    dropped = sum(1 for _ in open(path)) - 1 - len(kept)
    with open(path, "w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(kept)
    print(f"dropped {dropped}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
