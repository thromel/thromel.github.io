---
title: Image Caption Generation with BERT Context Vectors
description: A course project that adds BERT word vectors to the "Show, Attend and Tell" image captioning model, trained on MS-COCO.
img: /assets/img/projects/image-caption-pipeline.svg
img_alt: 'A photo passes through ResNet-101 and soft attention to an LSTM. The LSTM also reads BERT word vectors and predicts the next word.'
importance: 10
category: engineering
github: thromel/Image-Captioning-ML-Project
---

## At a glance

- **Status:** Completed course project for CSE 472 (Machine Learning) at BUET
- **Problem:** Describe a photo in one sentence, using BERT to represent the words of the caption.
- **Role:** Co-developed the model, training and validation code
- **Evidence:** One saved validation run and a notebook of sample captions
- **Technologies:** PyTorch, BERT, Computer Vision, NLP

## The model

We started from [Show, Attend and Tell](https://arxiv.org/abs/1502.03044), which writes a caption one word at a time and looks at a different part of the photo for each word.

- **Encoder:** a pretrained [ResNet-101](https://arxiv.org/abs/1512.03385) turns the photo into a 14 × 14 grid of features.
- **Attention:** soft attention weights that grid at every step, based on what the decoder has seen so far.
- **Decoder:** an LSTM with 512 units picks the next word from a vocabulary of 8,853.
- **Word vectors:** the decoder can use embeddings learned from scratch or the last layer of a frozen [BERT](https://arxiv.org/abs/1810.04805) model.

BERT often splits a word into pieces, while our vocabulary keeps it whole. We added the vectors of the pieces together to get one vector per word.

We trained on the 2014 [MS-COCO](https://cocodataset.org/) training images and checked the model on the validation images.

## What we measured

The repository keeps the scores from one validation run. The file doesn’t say which checkpoint or word vectors it used.

| Measure                   | Score |
| ------------------------- | ----: |
| Validation loss           | 2.457 |
| 1-gram precision (BLEU-1) | 0.694 |
| 2-gram precision          | 0.454 |
| 3-gram precision          | 0.310 |
| 4-gram precision          | 0.218 |

These scores can’t be compared with published captioning results, for three reasons:

- During validation, the decoder received the correct previous word at each step. A captioning system in use has to rely on its own earlier guesses.
- With BERT switched on, it read the whole reference caption at once, so the vector for one word could carry hints about later words.
- Each prediction was scored against one reference caption, and the script reports each n-gram length separately. Standard BLEU-4 combines all four.

We also didn’t save a matching run without BERT, so I can’t say how much BERT helped.

## Sample captions

These pairs come from the saved notebook, which has the same limits as the scores above.

| Model                                                          | Reference                                            |
| -------------------------------------------------------------- | ---------------------------------------------------- |
| two elephants that are standing in the dirt .                  | two elephants that are standing in the dirt .        |
| a red chair sitting on top edge of a wooden pier .             | a wicker chair sitting on the end of a wooden pier . |
| a chef preparing a in a kitchen area                           | a chef preparing sushi in a kitchen area             |
| a room with many furniture furniture and furniture furniture . | a room with older styled furniture and old lamps .   |

The third caption drops the word that matters most, and the last one gets stuck repeating itself.

## A later rewrite

I later reorganized the code so that each part can be swapped. It has ResNet, ViT, Swin and CLIP encoders, and LSTM, Transformer and GPT-2 decoders. It also has several kinds of attention and code for curriculum and reinforcement learning.

That version is unfinished. The step that passes image features to GPT-2 is still a placeholder, and the repository has no saved runs for any of the new combinations, so I don’t report results for them.

## What I’d do next

1. Generate captions from the model’s own words, and score them against all five MS-COCO references with the standard tools.
2. Train the same model with and without BERT, so the comparison answers the question we started with.
