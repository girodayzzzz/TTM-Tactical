"""Compare a local release artifact with a trusted SHA-256 digest."""
import argparse
import hashlib
import hmac
import re
from pathlib import Path


def verify(path, expected):
    if not re.fullmatch(r'[0-9a-fA-F]{64}', expected):
        raise ValueError('Expected exactly 64 hexadecimal characters')
    digest = hashlib.sha256()
    with Path(path).open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return hmac.compare_digest(digest.hexdigest(), expected.lower())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('artifact')
    parser.add_argument('sha256', help='Digest obtained through a trusted channel')
    args = parser.parse_args()
    try:
        matched = verify(args.artifact, args.sha256)
    except (OSError, ValueError) as error:
        parser.exit(2, f'Verification error: {error}\n')
    print('Digest matches (not a malware or signature check).' if matched else 'Digest mismatch: do not install.')
    return 0 if matched else 1


if __name__ == '__main__':
    raise SystemExit(main())
