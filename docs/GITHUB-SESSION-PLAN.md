# GitHub handoff — SCMS application archive

The deliverable is `scms-app.zip`. The archive has no `.env.local`, database passwords, or service-role values. Recommended repository: a new empty repo named `scms` (private until launch). Do not upload this application into `arbabtalha/slopless`.

## Option A — extract with GitHub Actions

1. Create a new **empty** GitHub repository; do not initialize it with a README.
2. Upload `scms-app.zip` to the repository root.
3. Add `.github/workflows/unpack.yml` from this archive. Because it is inside the zip, either extract just that file locally and upload it, or create the short workflow from the file below through GitHub's file editor.
4. Open Actions → **unpack-scms-app** → Run workflow. It extracts the app and commits the checked-in files.
5. Once extracted, remove the uploaded zip if desired and protect `main` before ongoing changes.

The included `.github/workflows/unpack.yml`:

```yaml
name: unpack-scms-app
on:
  workflow_dispatch:
permissions:
  contents: write
jobs:
  unpack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Unpack application
        run: unzip -o scms-app.zip
      - name: Commit extracted files
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add -A
          git diff --cached --quiet || git commit -m "chore: unpack SCMS application"
          git push
```

## Option B — extract locally

Download the zip, extract its contents into the new repo, then push the extracted files. Do not commit `.env.local` or any real keys.

## Before deployment

Use the `Session 4` steps in `VERCEL-DEPLOY.md`. Obtain the public hCaptcha site key and configure the environment variables in Vercel and Supabase Auth. Add the Vercel host to Supabase's redirect allow list. See `DEFERRED.md` for the live sign-in and RLS checks still to perform.
