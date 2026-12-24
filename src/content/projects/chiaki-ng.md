---
title: chiaki-ng for Apple Silicon
description: I fixed a PS5 discovery bug and built a native Metal renderer that cut median 1080p render time from 5.955 ms to 0.696 ms on my M5 Pro.
importance: 2.5
technologies: [Metal, VideoToolbox, HEVC]
category: engineering
github: thromel/chiaki-ng
url: https://tanzimhromel.com/chiaki-ng/
---

I wanted to play GTA 6 while I was away from home. I had my MacBook, my PS5 was back home, and I hadn’t packed a controller. I figured the tricky part would be playing with a keyboard. I got stuck a little earlier than that.

> Waiting for console…

## One character hid my PS5

Sony’s Remote Play app could reach my console. [chiaki-ng](https://github.com/chiaki-ng/chiaki-ng), the open-source client I’d been using, showed an empty list. I didn’t want to risk losing the pairing while I was away, so I cloned the repo and followed the discovery request.

PlayStation Network returned exactly one PS5 with Remote Play enabled. Its name differed from my saved registration by **one character**. Chiaki discarded it before it ever reached the screen.

I added a way to verify a renamed console against the existing registration. When there’s one PS5 and one saved registration, the user can request a check. The client verifies the console’s hardware address before remembering the match. I [submitted the fix upstream](https://github.com/chiaki-ng/chiaki-ng/pull/963).

## What happens to a frame?

Once I could connect, I kept noticing little pauses. I started timing frames to see how much of the wait came from my Mac.

The previous renderer mapped the decoded video and uploaded its image planes through libplacebo and Vulkan. In [my fork](https://github.com/thromel/chiaki-ng), I wrote a Metal renderer that reads the pixel buffer Apple’s VideoToolbox decoder already produced. Chiaki can still switch back to the previous renderer for menus, overlays and HDR.

I sent the same synthetic 1080p HEVC frames through both renderers on my M5 Pro. Across 480 paired measurements, median time from frame preparation to GPU completion fell from **5.955 ms to 0.696 ms**. That’s **8.56× faster** in this offscreen test. The two renderers use different scaling filters.

In a separate 1080p60 replay at 20 Mbps, both renderers kept up with the stream. I averaged four runs of 900 frames per renderer.

| Resource                     | Vulkan via MoltenVK | Native Metal | Reduction |
| ---------------------------- | ------------------: | -----------: | --------: |
| CPU usage, share of one core |               9.20% |        3.87% |       58% |
| GPU time per frame           |            3.086 ms |     0.394 ms |       87% |
| Process memory footprint     |           244.5 MiB |    185.7 MiB |       24% |

The most useful number for me was the **5.26 ms saved per frame**. At 60 fps I have 16.67 ms to work with. That extra room helps, but I still saw gaps of over 100 ms between decoded frames during remote play. A faster renderer can’t display a frame that hasn’t arrived yet.

That’s the part of open source I love. I could follow one missing console all the way from a name check to the pixels on my screen, then leave the fix and the measurements for the next person.

[Build the Mac app](https://tanzimhromel.com/chiaki-ng/#build-the-app) · [See the full benchmark comparison](https://tanzimhromel.com/chiaki-ng/#metal-vs-vulkan)
