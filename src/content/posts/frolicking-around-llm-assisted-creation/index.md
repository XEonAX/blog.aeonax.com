---
title: Frolicking around with LLM assisted creation
subtitle: Everyone seems to be putting something or the other on LinkedIn. Here is my article, written manually (Like the olden times)
slug: frolicking-around-llm-assisted-creation
source: https://www.linkedin.com/pulse/frolicking-around-llm-assisted-creation-sumant-vanage-ksfef/
pubDate: 2026-05-01T08:34:36+05:30
cover: ./cover.png
coverAlt: Only AI generated thing in the article
coverCaption: "--- -. .-.. -.-- / .- .. / --. . -. . .-. .- - . -.. / - .... .. -. --. / .. -. / - .... . / .- .-. - .. -.-. .-.. ."
coverCaptionMono: true
---

An year, a quarter, a month, and a day after [my previous linkedin post](/posts/2024-year-review/), here we are again looking at another post.

Content Warning: Human written text, includes intentional typos and gramatical mistakes

* * *

Lots of stuff happened during this time at work and outside of work. I got tired of the word "Credits" (shudders in 'Ledger Migration'). I got to closely see what goes on, in a well managed hospital, my newfound respect for people working there, the processes, the chances for mistakes, the paperwork and why there's no alternative, traffic jams for lifts, how the roads are silent and empty at 2 am, and how noisy an ICU is. The realization behind receiving "Take care" messages and what it entails. Wondering if there's a [BCP](https://en.wikipedia.org/wiki/Business_continuity_planning) for families instead of businesses. The gratitude for people at Energy Exemplar for supporting me in this difficult time. Coming back to "credits" and tallying them up again for months. Getting a wonderful team to manage.

Lots of developments happened in the field of LLMs. The steady improvement of LLMs and its usecases. From asking questions to ChatGPT, to seeing LLM assisted auto-complete go from one line to one function to entire applications, how magical it felt when Cursor read your mind and implemented next 10-20 lines while suggesting next lines to navigate to. How people started spending more time in Chat panel in Cursor and VSCode Copilot. To people shifting completely to CLI. (I like the confidence of people daring to YOLO). And then going on to juggle multiple agents. How product people became developers and started giving us a working prototype for us to productionize. Also noticeable was the meteoric rise of the mind share of AI in tech and non-tech people. Businesses now having to compete with their AI offerings against customer's vibe coded solutions.

This was also a time where I made lots of small projects. Projects which would take me months then, now could be made in days. But there in lies a problem. 2 Years back when I showed projects like this to other people I had pride and they had awe. With projects I made recently I had doubts (Did I even make it?). Previously I would remember each and every function that went in. I could have the entire code base mind mapped. With few clicks I could navigate from one unit to another. And now, I do not even know which file has what.

But then that makes you wonder, should you even be aware of the code? or should only LLM be aware? Is Determinism no longer important? Previously I paid attention to detail and painstakingly fixed niggles and worked hard to get in QoL improvements into my projects. Now its all standard level of implementation and looks generic. It might work but its boring. Feels like all the vibe coded projects being made. A flood of mediocrity.

![Marie Kondo on a sofa, captioned "This one does not spark joy."](./images/01-image.png "How it feels looking at LLM assisted creations")

This was also the time when, copilot enhanced my business plan into a billion dollar generating revenue machine, and then proceeded to [delete](https://en.wikipedia.org/wiki/Rm_(Unix)) it.

![Agent log: reads GDD.md, promises a massively enhanced version, then deletes the file.](./images/02-image.png "There goes my billion dollar generating plan")

Maybe it was my mistake, I forgot to add "Make no mistakes" in the prompt.

When making something becomes easy, you also tend to drop working on it faster. Because you lose interest faster, since you were not that involved from start and there is another shiny thing to focus on.

* * *

During this period Clair Obscur: Expedition 33, a RPG game with turn-based fighting was released. And since I didn't have the hardware to play I just watched the gameplay on Youtube. Its a very artistic game. It inspired me to create a below vibecoded game. Note the vibecoded, LLM generated look. I used VueJS since we use that at work.

[ANXRPG - Turn-Based Fighting RPG](https://rpg.aeonax.com/)

Where's the fun in using LLM assistance to create a game when you can create a game that uses LLM assistance to generate a game world as you play. This was in terminal - text based RPG game. Sadly I do not have a screenshot recorded. (I also do not have ollama installed, I now use llama.cpp) but you can see the rapid prototyping below https://github.com/XEonAX/ANXTextralis

![ANXRPG commit history: a run of feature commits by XEonAX on 26 Jan 2026.](./images/03-image.png "Ultra Rapid Prototyping, Includes Tests Too")

* * *

After this I started hearing stuff about autonomous LLM agents, and embarked on my own journey of creating something like that. On one fine evening of 1st Feb 2026 made many commits

![ANXAgentSwarm commit history: session recovery, CI/CD, tests and SignalR work, committed on 1 Feb 2026.](./images/04-image.png "Commits go brrrr...")

Made something that could have a team of agents talk among themselves and create a todos app web page using Gemma3

![ANXAgentSwarm workspace: the Coordinator delegating a to-do app to a UI Engineer.](./images/05-image.png "Given a 1 line requirement, The team delivers stuff. Just like real life ;)")

![The Coordinator hands the basic to-do app to a Senior Developer, asking for completion and deletion.](./images/06-image.png "Team Collaboration at work")

Few days later VSCode also released sub agent support

![The VS Code blog post titled "Orchestrate with subagents".](./images/07-image.png "SubAgentic Development support added to VSCode")

* * *

Then suddenly Clawdbot went viral, they renamed it twice, finally settling on OpenClaw. The system it operated on was simple. But I couldn't come to trust it with any of my data.

![Boromir meme: "One does not simply give access to all your online accounts to 4 month old product."](./images/08-image.png "One does not simply walk into mordor, with Claws")

So made my own, ClawPilot using VSCode Copilot.

[GitHub - XEonAX/ClawPilot: Claw with dotnet, sqlite and openrouter](https://github.com/XEonAX/ClawPilot)

As seen below in action

![Telegram chat: the bot describes AEonAX and schedules a 7 PM ping, then asks for a chat ID it should already have.](./images/09-image.png "It remembers and reminds, albeit with bugs")

* * *

Then CD Projekt Red's Cyberpunk 2077 went on sale. Its an open-world, action-adventure RPG with deep lore. Runs on Silicon Mac.

[Cyberpunk 2077 on Steam](https://store.steampowered.com/app/1091500/Cyberpunk_2077/)

After finishing the game, I was itching to create something, with LLM assistance I could create stuff faster. But wanted to create something which had a bit more efforts (tokens I mean) put in. Spent 1.5 months of VSCode Copilot Pro and created this. Creating something like this without LLM assistance would have taken me atleast 4 months. But then I would have learnt to use PixiJS and HowlerJS well. Which I currently have used without even opening their documentation pages.

[TowerPunk: Cyber Defence](https://towerpunk.aeonax.com)

Then VSCode Copilot dropped Opus models from Copilot Pro. Why even call it Pro. I knew they had initially priced it way lower than sustainable, they were doing request based pricing instead of token based. That's why I got an annual subscription. It was good while it lasted. They made radical changes recently. Like removing Opus from Pro. and making the multiplier for Opus 27x from current 3x.

![A table of Copilot model multipliers, with several Claude and Gemini models rising sharply from June 2026.](./images/10-image.png "Valuable Stochastic Parrots getting costlier")

This does raise some questions in my mind. What happens when the most powerful models are no longer affordable? And old models are discontinued. Who benefits, who loses?

What if geopolitical developments put sanctions on the export of LLM Services? What happens if this occurs after the Indian IT sector gets addicted to the LLM Assistance? Does it even stay relevant in the Global Stage?

What happens when LLM models start taking decisions affecting daily life and common people, And someone affected by those decisions cannot reach humans on the support side of the system, because support is now handled by LLM bots who respond with excuses.

Lots of people nowadays use LLMs to improve their written communications, which in turn makes them sound like a LLM. Thus creating very generic/NPC like written prose. If you do not put in efforts to write something, do you understand it well enough that you are able to write it for others to read and understand the same? Is it even worth reading something that no one has spent efforts writing?

Once intelligence becomes a utility service available like running water, available to those who can pay the bill. What happens to white collar jobs? Will they be pushed into doing physical labor? Until advancements in robotic dexterity replaces that aspect as well?

What happens once we have intelligent robots? When they start frolicking around creating stuff? What will we even do?
