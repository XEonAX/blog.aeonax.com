---
title: Deaf agents can see sounds
# agent-written summary; replace with a line by the author
description: A text-only model, a spectrogram, and a rail-gun sound effect that needed its alarm removed.
slug: deaf-agents-can-see-sounds
source: https://www.linkedin.com/pulse/deaf-agents-can-see-sounds-sumant-vanage-712ff/
pubDate: 2026-10-19T23:57:59+05:30
cover: ./cover.png
coverAlt: ".-. --- -... --- - / ...- .. ... ..- .- .-.. .. --.. . ... / ... --- ..- -. -.."
coverCaption: ".-. --- -... --- - / ...- .. ... ..- .- .-.. .. --.. . ... / ... --- ..- -. -.."
coverCaptionMono: true
---

While I was trying (2nd attempt after almost 5 years) to replicate a game poc from a MythicLegionDev

[![Remaking My First Game! | Devlog #1](../../../images/videos/OU3B3D-52us.jpg "Remaking My First Game! | Devlog #1")](https://www.youtube.com/watch?v=OU3B3D-52us)

I went exploring for some nice sound effects for the rail-gun. I found a nice epic sounding effect

[Plasma cannon at the space station — newlocknew (Freesound)](https://freesound.org/people/newlocknew/sounds/565451/)

But it had an alarm/claxon sound ringing as part of the charging sequence. I was wondering if I could somehow find one without the alarm loop. There wasn't any sfx from same creator without this ringing sound.

I knew I could edit the sound using Audacity or something. But I did not know how one subtracts a sound from another sound when you only have one sound file which includes various sounds. So I did what everyone does nowadays. But with a twist. I wrote below prompt in deepseek harness. knowing full well, that deepseek only has text and image modal inputs.

![The prompt and the attached sound](./images/01-image.png "One sound effect attached, one question asked.")

I was expecting it to struggle and frolick around for some time and give up stating its lack of abilities to do what I asked it to do.

But it seems I had underestimated it.

![The agent's reasoning trace](./images/02-image.png "Running commands, reading spectrograms, measuring the loop period.")

The first thing it did was to visualize the sound

And then it did some maths, observed the spectograms, spent some tokens thinking about why does the alarm stop earlier than firing of the shot. I clarified that it does end early. and finally it wrote one python which de-claxoned the sound effect

![The model's write-up](./images/03-image.png "What the claxon actually was, and how it removed it.")

![Spectrograms before and after](./images/04-image.png "Original with the claxon on top; claxon removed below.")

You can hear the before (it sounds epic) and after below (ai-generated warning!)

[![Deaf agents can see sounds](../../../images/videos/8UW46A5mVJw.jpg "Deaf agents can see sounds")](https://www.youtube.com/watch?v=8UW46A5mVJw)

An expert audacity user/sound engineer could have done this manually. But now I was also able to do it, without going a week down this rabbit hole.

You can see my attempt 2 below:

[![LithicLegion inspired from MythicLegionDev's devlog](../../../images/videos/Ndo7UncrgyM.jpg "LithicLegion inspired from MythicLegionDev's devlog")](https://www.youtube.com/watch?v=Ndo7UncrgyM)

Might look noobish, but it sounds kinda epic.
