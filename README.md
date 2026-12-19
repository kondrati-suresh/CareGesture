# CareGesture

A single-screen communication prototype for someone who can gesture or tap but may find speaking difficult. A caregiver on the same device can see and acknowledge requests. **Never rely on this for emergencies, monitoring or clinical decisions.** No remote delivery. The included classifier uses synthetic features only.

[Watch or download the live gesture demo](demo.mp4) · [Detailed metrics](evaluation.json)

The recording shows all five requests arriving in the caregiver inbox, spoken feedback, gesture settings and the sample collection form. The webcam preview is masked for privacy. This is a live demonstration of the synthetic model, not a participant evaluation.

## Run locally

Install Node.js 22 or newer. From this folder run **npm start** and open the URL printed in the terminal in Chrome. If port 4173 is busy, the server automatically selects a free port. No packages are needed for normal use. For browser tests install Chrome and run **npm ci** then **npm test**. Stop the server with Ctrl+C.

Tap a need or start the camera and grant permission. Camera mode downloads MediaPipe Tasks Vision and its hand detector from jsDelivr and Google. Frames are processed in the browser. Optional speech uses the browser's speech service, which may be online. Keep identifiers out of this demo. History and mappings persist in local browser storage until you clear site data. Use one tab.

## Planning report and collection guide

Choose only comfortable movements. Use Customize gestures to swap requests. The thumb is ignored. Three fingers means index, middle and ring. A relaxed fist is neutral. Hold a pose for 850 ms. Hold neutral before repeating the same request. Missing hands and uncertain frames interrupt the hold. Manual controls remain available.

| Label | Pose | Default output | Illustrative finger ratios |
|---|---|---|---|
|0|Relaxed fist|None|.44 .44 .44 .44|
|1|Open palm|Assistance|.94 .94 .94 .94|
|2|Index|Water|.94 .44 .44 .44|
|3|Index and middle|Food|.94 .94 .44 .44|
|4|Three fingers|Comfort|.94 .94 .94 .44|
|5|Little finger|Discomfort|.44 .44 .44 .94|

1. Obtain informed permission from volunteers before capture. Avoid patient data. Explain storage and deletion. Assign random alphanumeric codes such as P07 and S02. Keep the same participant code across sessions.
2. Aim for eight volunteers, two sessions each and 20 independent examples per pose per session. Vary hand angle, distance and lighting. Relax between examples. Skip uncomfortable poses and document gaps.
3. Start camera, expand Collect training samples, confirm consent, enter codes, select the actual pose and save each sample. Check labels independently of displayed predictions. Export before reload. CSV columns are participant, session, label and four ratios in index-to-little order. Combine exports under one header in private/samples.csv. Keep exports offline and delete per consent.
4. Run **node train.mjs private/samples.csv** to overwrite model.json and evaluation.json locally. Reload the app. Review permissions before sharing even aggregate outputs. **npm run train** restores the synthetic baseline.

## Architecture

~~~mermaid
flowchart LR
 A[Consented labelled poses] --> B[MediaPipe landmarks and ratios]
 B --> C[Participant split]
 C --> D[Train centroid and KNN]
 D --> E[Held-out evaluation]
 D --> F[Saved centroid model]
 G[Webcam] --> H[Landmarks and ratios]
 H --> I[Classifier]
 F --> I
 I --> J[Reject uncertainty and require stable pose]
 J --> K[Mapped request on dashboard]
 M[Manual buttons] --> K
 K --> L[Acknowledgement]
 K --> N[Local storage]
 L --> N
~~~

MediaPipe extracts 21 landmarks. For each non-thumb finger divide 3D base-to-tip distance by the sum of the three segment lengths. Translation and uniform scale cancel. This fixed transform learns nothing from test data. Centroids average training features per pose and store only six vectors. Five-neighbor voting can capture multiple hand shapes but retains individual samples. Both reject distant inputs. Centroids require a distance margin and KNN requires four votes.

## Evaluation and limitations

Seed 23 generates fictional straightness ratios with participant offsets and sample noise. No images or real people were used. The last quarter of sorted participant codes is held out across all sessions. Six simulated participants supplied 1,440 training rows and two supplied 480 test rows. Results measure isolated feature classification, excluding webcam errors and timing.

| Model | Accuracy | Macro F1 | False alerts | Missed requests |
|---|---:|---:|---:|---:|
| Centroid (deployed for compact aggregate storage) |85.63%|0.919|0|45|
| KNN |97.08%|0.984|0|4|

See evaluation.json for per-class precision, recall and F1. Matrix rows are true labels 0–5 and columns are predictions 0–5 then rejection. False alerts count neutral samples classified as requests. Misses include rejected or misclassified non-neutral samples. These figures cannot estimate real-world reliability.

Chrome automation checks manual requests, acknowledgement persistence and mapping changes. Logic tests cover absent hands, ambiguity and sustained input. Pending live protocol: ask unseen volunteers to attempt each comfortable request ten times, repeat under dim lighting and with smaller movements, then leave the frame for two minutes. Record wrong, missed and duplicate events, idle alerts per minute, response time and manual fallback success. Stop if uncomfortable. Occlusion, bent fingers and lighting may degrade tracking. Reassess thresholds on development participants before a fresh held-out evaluation.

## Proposed solo schedule

| Day | Owner and milestone | Dependency |
|---|---|---|
|1–3|Intern drafts scope, architecture and consent plan for mentor review|Volunteer availability|
|4–5|Intern collects and audits labels|Consent and webcam|
|6–7|Intern compares models and checks grouped metrics|Complete class coverage|
|8–9|Intern tests dashboard and accessibility with volunteers|Saved model and browser permissions|
|10–11|Intern records live demo and finalizes report|Live test notes|

At each two-day review show the working increment, sample counts or metrics, blockers, feedback addressed and next targets. No mentor reviews or volunteer sessions are claimed.


