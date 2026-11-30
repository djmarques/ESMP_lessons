# Context note: mathematical models of the brain

Written on 28 November 2026, at Daniel's request, from a conversation in the project "High School teaching". Purpose: carry the context of one idea into the research project, so it can be researched there independently.

## 1. The idea, in Daniel's words

> "I believe there should be some underlying math in these simulations. One topic that might interest me to explore with you in the future is computational neuroscience."

> "I think it should perhaps use some real mathematical models, as long as the animation stays clear - but maybe not for this class, but perhaps even to try to better describe the brain using mathematical models (of which circadian models are just a type of model used, and the network properties could further improve them and introduce some modeling of interindividual differences)."

Daniel and Claude agreed that this is a research question, not a teaching question. Nothing was decided about scope, methods or data. No literature on this idea was searched or checked in that conversation.

## 2. Where the idea came from

Daniel teaches Psicologia (Módulo 4, "Fatores e processos de aprendizagem") and was reviewing 3D lesson simulations that Claude built for his class website (repository `djmarques/ESMP_lessons`, folder `psicologia/m4-aprendizagem`). The simulations show neurons firing, and Daniel asked what mathematics was underneath.

## 3. What mathematics the lesson simulations actually use

This is a description of classroom models, written by Claude. They were built to be clear, not to be research tools.

| Simulation | Rule used | Honest status |
| --- | --- | --- |
| Cloud of "neurons" on the brain | Each point flashes at random with a probability proportional to a firing rate (a Poisson process) | Illustrative |
| Route-learning game ("fire together, wire together") | Hebbian rule: a weight grows towards a ceiling when two groups are active together, and decays by a fixed fraction when unused | Illustrative numbers |
| Habituation (alarm, sea slug) | Response multiplied by a constant at each repetition (exponential decay) | Illustrative numbers |
| Action potential | Voltage curve drawn by hand from eased segments (−70, −55, +40, −78 millivolts) | Not the Hodgkin–Huxley equations |
| Sound travelling from ear to auditory cortex | Feed-forward chain of leaky integrate-and-fire neurons (see below) | A real model type, but fitted by hand |

### The one real model: leaky integrate-and-fire chain

- Membrane: dV/dt = −V / tau, with V in millivolts above rest. Each incoming spike adds a fixed weight after a delay.
- Spike: when V reaches 15 millivolts above rest (from −70 to −55 millivolts), then reset and a refractory pause.
- Auditory nerve fibres are not integrated: they fire at random (Poisson) at a rate that jumps when the sound arrives and then adapts.
- 160 neurons per station; each neuron listens to 10 or 12 random neurons of the station before it.
- Stations: auditory nerve, three brainstem stations, thalamus, primary auditory cortex, surrounding auditory areas, amygdala.
- Habituation is modelled as a lower probability that a spike arriving at the amygdala releases transmitter.
- Code: section 9 of `neuro3d.js` (`HEAR` and `simulate`).

Limits, stated plainly: the delays and weights were adjusted by hand until the first spikes fell at about 2, 3, 8 and 13 thousandths of a second (nerve, brainstem, thalamus, cortex). The timings are therefore fitted, not predicted. The model has no inhibition, no feedback connections and no sound frequencies. The one source checked for the timings was Parkkonen, Fujiki and Mäkelä, "Sources of auditory brainstem responses revisited: contribution by magnetoencephalography", *Human Brain Mapping* (2009).

## 4. Model names Claude mentioned in passing

These were mentioned by Claude as possible classroom upgrades, not as a research plan, and were not discussed further: the Hodgkin–Huxley equations (action potential), the Rescorla–Wagner rule (classical conditioning), temporal-difference learning (dopamine and reward prediction error).

## 5. What is open

Everything about the research idea itself: which circadian models, what "network properties" would mean in that setting, how interindividual differences would be represented, and against which data. These are Daniel's to define in the research project.
