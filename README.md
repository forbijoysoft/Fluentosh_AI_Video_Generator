# Fluentosh AI Video Studio

This Windows app renders portrait grammar quizzes, two-person dialogues and spoken English lessons locally. No API key, database, Python, separate FFmpeg install or cloud account is needed.

## Start

Use Windows x64 with Node.js and npm (tested with 26.13.0 and 11.20.0), Windows PowerShell, Microsoft Edge at C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe and either Kokoro or a US or UK English desktop speech voice.

Open PowerShell in D:\Fluentosh_AI_Video_Generator. On a fresh checkout run `npm.cmd ci` once with internet access. This workspace already has the dependencies. Run `npm.cmd run dev`, leave the terminal open and visit http://127.0.0.1:3000 in Edge. Use the exact IP for the local API. Press Ctrl+C to stop. Keep the server private to this computer.

## Make a video from a prompt

Open Dashboard or Create Video. Type a request, then click Generate Video. The studio creates the script, records each voice, times the animation, renders an MP4 and shows a player and download link. Leave the tab open. Exported Videos lists local MP4s created by the studio. The folder also contains development test renders.

Try these prompts.

- Create a 15-second B1 English grammar quiz about Past Simple and Past Continuous.
- Create an animated English conversation between a customer and a waiter at a restaurant.
- Make an A2 British English conversation at the airport. Speak slowly.
- Teach a B1 learner how to politely ask for help in English. Include an example.
- Create a conversation between two people asking for directions to the library.

For exact wording, start with `Script:` on its own line. Follow it with up to eight lines, each up to 130 characters. Use one or two speaker names, for example `Mia: Can you help me?` and `Sam: Of course!`. To review before spending time on a render, choose Edit before rendering. Always review generated wording and accuracy before publishing.

The prepared grammar and conversation prompts use local topic matching. Each matching topic uses a fixed example. A level in a prepared prompt sets the badge. Other short lessons use local Qwen2.5 0.5B Instruct. Install the writing model once on a fresh machine with `node services/install-writer.mjs` (about 786 MB plus tokenizer). The source is https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct. The installer checks the ONNX file against its published SHA-256 digest. The writer runs in a separate Node process with remote loading disabled and exits before speech starts. No prompts are sent to a cloud model.

The default size is 720 × 1280. Include 1080p for full HD. A duration from 12 to 45 seconds is a target. Speech can extend it. Each dialogue caption follows its recorded line. Mouth movement is approximate. Animation uses a library of SVG scenes. New artwork is not generated. Model-written scripts can contain mistakes, especially for complex requests. The quiz format requires a supported grammar topic.

## Make a quiz manually

1. Choose Animated Grammar Quiz under Manual editor on the dashboard. Change the project title, level, question, four answers and explanation. Use underscores for a blank. Click the letter beside the right answer. Check the grammar yourself.
2. Select a kitchen illustration or text only. Use Start, Timer and Reveal to inspect the timeline. Edit the brand, colours, movement and countdown. Save project stores an editable draft in this browser profile. Clearing site data clears drafts. Save before leaving the editor.
3. Choose an offline voice under Narration, adjust speech rate and volume, then click Generate Video. The selected voice reads the question and then the correct answer and explanation. The preview may need a click on Play if autoplay is blocked. Use Replay with voice or Hear answer to check speech. Generate again after editing the question, answers, explanation, voice or rate. Appearance, timing and volume changes preserve narration.
4. Select 720p for a faster render or 1080p for full resolution. Click Export MP4. Export reuses matching voice clips and saves a uniquely named file under exports. Keep the tab open. The completion notice shows the filename. Open that folder in Explorer. WAV recordings stay in exports/speech and can accumulate.

## Natural narration

On a fresh installation run npm.cmd run voices after npm.cmd ci to download the local quantized Kokoro model once (about 93 MB). This workspace already has the files. The model runs on the CPU with remote model loading disabled. Quiz text stays local. The first generation can take longer. Matching WAV clips are cached.

New quizzes default to Heart (US) when installed. Other options include Emma (UK), Michael (US) and George (UK). For a saved project select a new narrator under Offline voice and save again. Try a speech rate of -1 for learners who need more time. The neural narrator asks which answer fits and uses an ellipsis for the gap. Pause length varies by voice.

Model source https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX. See node_modules/kokoro-js/LICENSE for the Apache 2.0 package terms.

## Voice Library

Open Voice Library and click Listen to audition an installed narrator. New quiz with this voice starts a fresh draft. Save the current draft first. In the editor, a negative rate slows speech and a positive rate speeds it up. Voice volume affects both the preview and MP4. Player volume only affects playback.

The studio checks Windows for US and UK English SAPI desktop voices on page load. Refresh after installing a voice. Where the selected voice is missing, choose another in the editor. To troubleshoot silence, use Replay with voice, check the Windows volume mixer and confirm the browser tab is unmuted. The countdown is intentionally silent.

## How it works

The Next page supplies a quiz object to Remotion Player. Each frame of video/Quiz.jsx uses the same clock to animate the SVG, timer and answer. The server validates the fields and starts services/render.mjs. Kokoro or Windows SAPI makes two WAV recordings. FFprobe measures each recording. The target duration grows if necessary so the answer can finish. Remotion renders using Edge and its bundled FFmpeg tools. The output is portrait H.264 with AAC at 30 fps.

## Troubleshooting and checks

- If Windows voice generation fails, run `(New-Object -ComObject SAPI.SpVoice).GetVoices('Language=409') | ForEach-Object { $_.GetDescription() }` in Windows PowerShell. If empty, add English (United States) text-to-speech in Windows Settings under Time & language, download the speech component and restart the app. A desktop SAPI voice must appear in this check. Use a normal Windows session with loopback access.
- If rendering fails, check the terminal, Edge path, disk space and Windows permissions. Retry at 720p. Cancellation may leave temporary files.
- With the server running, use `npm.cmd test` for the Edge preview check. Add `-- --export` to test rendering a deliberately edited quiz. Run `node services/render.mjs` to rebuild exports/sample.mp4 and `node verify.mjs` to check playback and capture a Bangla preview.

## Limits

Current formats include a grammar quiz, a two-speaker dialogue and a teacher presenting a short lesson. Music, separate subtitle tracks, full libraries, file-based project management, batch and other aspect ratios remain pending. Kokoro and Windows speech are synthetic. Check pronunciation before publishing. Bangla display uses a bundled font. English speech cannot narrate Bangla correctly. Review longer text for fit. The website and tagline are fixed. See CHECKLIST.md for scope.

## Licensing

Remotion 4 is source-available under a custom license. See node_modules/remotion/LICENSE and https://www.remotion.dev/docs/license for eligibility before commercial use. Individuals and qualifying small teams can use it free. Larger commercial teams may need a paid license. Windows speech and Edge are Microsoft components. Check voice usage rights before publishing. The kitchen SVG is original to this project. Noto Sans Bengali uses SIL OFL 1.1. Next.js, React and Tailwind use MIT licenses. Lucide uses ISC with some MIT artwork. Check the installed dependency notices, including the bundled FFmpeg build, before redistribution. No stock music or external media is included.
