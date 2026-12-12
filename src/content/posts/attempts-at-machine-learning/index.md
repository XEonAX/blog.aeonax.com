---
title: Attempts at Machine Learning
# agent-written summary; replace with a line by the author
description: Teaching a four-wheeled bot to flip itself over, one reward function at a time.
slug: attempts-at-machine-learning
pubDate: 2020-07-17T02:07:37+05:30
cover: ./cover.webp
coverAlt: A white four-wheeled bot on a blue prototype grid, facing a cone-shaped target
coverCaption: Bot bumbling towards the target
---

I was once fascinated by a video of AI playing a game of hide and seek. It showed how AI could learn to play, how it was fun to watch it play, and later on how it broke the rules set by its makers who had not thought that it would do so.

Since then I always wanted to try my hand at making something similar myself (no matter how simple).

I wanted to make an AI that could do flips in 4-wheeled bot

![The bot on the prototype board](./images/01-bot.webp "Four wheels on three cubes fixed in a line.")

To do that first we need to make a bot. So I made one by attaching 4 wheels to 3 cubes fixed in a line. Wheels don't steer, But left and right wheels can rotate independently to turn the bot.

![The bot turning on the spot](./images/02-turn.webp "Turning the bot by just rotating the wheels on one side.")

Before the machine could learn to do some flips I had to learn how to make the machine learn 😅

So I started with a simple goal, spawn the bot and a target on square board. Reward (increase the score) the bot when its center reaches the target and end the training episode

![Overhead view of the bot and the target marker](./images/03-board.webp "Spawn a bot and a target on a square board.")

To speed things up, a small existential penalty (decrease the score) was added. If the bot fell from the board or fell on its side, it would just restart the training episode.

I thought this would be enough. So I let it train. Once the training was run for enough time, I used the brain generated to see what it did.

And surely it had learnt a thing. It had learnt to die, as quickly as possible. From the entire training it had learnt that existence is futile.

[![Nihilistic AI](../../../images/videos/9m6jbNQ7R9s.jpg "Nihilistic AI")](https://www.youtube.com/watch?v=9m6jbNQ7R9s)

In hindsight, It was my mistake, I hadn't set the rewards and penalties properly.

It had a continuous existence penalty, and a rare success reward. In its quest to increase the score it learned to reduce the existence penalty by killing itself as soon as possible.

I rectified this by giving a big penalty when it falls below the board or on its side. And an additional reward when it moves in the direction of the target.

And then it learnt to reach the target.

[![Survivor AI](../../../images/videos/OqQMjodJLA0.jpg "Survivor AI")](https://www.youtube.com/watch?v=OqQMjodJLA0)

From there I added an additional bonus if it had high angular velocity for a limited duration (we don't want it to learn to spin like a top)

[![Flippant AI](../../../images/videos/NpSbNWvEDNE.jpg "Flippant AI")](https://www.youtube.com/watch?v=NpSbNWvEDNE)

Mission accomplished I would say 🤘

Bonus Video of Flippants being trained

[![Flippants Training](../../../images/videos/mKwLRaQ44AI.jpg "Flippants Training")](https://www.youtube.com/watch?v=mKwLRaQ44AI)

AI playing a game of hide and seek

[![Multi-Agent Hide and Seek](../../../images/videos/kopoLzvh5jY.jpg "Multi-Agent Hide and Seek")](https://www.youtube.com/watch?v=kopoLzvh5jY)
