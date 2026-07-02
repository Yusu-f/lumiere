#!/bin/bash
# Download all Higgsfield masters into raw/ (bash 3.2-safe).
set -e
BASE="https://d8j0ntlcm91z4.cloudfront.net/user_38ylaHzeL8XVsMovyofgxT7HbJ0"
cd "$(dirname "$0")/.."
mkdir -p raw public/media

fetch() { # name url
  if [ ! -s "raw/$1" ]; then
    echo "fetching $1"
    curl -sfL --retry 3 -o "raw/$1" "$BASE/$2"
  fi
}

fetch hero.png        hf_20260702_135124_c335b677-61a5-4387-be8f-414db55da88e.png
fetch petals-cut.png  hf_20260702_135641_d22c65ee-0fa5-4dc6-847b-3dd932eb4020.png
fetch jasmine-cut.png hf_20260702_135644_589661e4-6344-4de4-8286-08d66e6cf82c.png
fetch gold.png        hf_20260702_135133_d350ba34-8ad2-4f1a-817f-ae6abb856715.png
fetch wisp.png        hf_20260702_135140_edcd107b-c6c4-4680-a9c5-70649b42a2c3.png
fetch silk.png        hf_20260702_135144_8e306815-a259-4800-9bc9-6a5a0a722645.png
fetch smokebg.png     hf_20260702_135148_1561bb5c-974e-471f-b6d4-bac6a7171059.png
fetch noir.png        hf_20260702_135626_1edc1faf-4dea-4980-b276-4b8945555ee7.png
fetch blanc.png       hf_20260702_135629_f7a45619-0664-4827-97cb-35f51808632a.png
fetch rouge.png       hf_20260702_135632_1f2c71b3-aeac-43d6-90c8-5fb2af9daa6b.png
fetch azur.png        hf_20260702_135634_e64bd542-245f-4e0f-b7b5-f1059cf0ed90.png

echo "downloads done"
ls -la raw/
