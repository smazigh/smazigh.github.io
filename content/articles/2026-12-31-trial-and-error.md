# Trial and Error

Show someone an airplane and they won't say it's magic. Most people have no idea why it stays up, but they know how it got there: years of engineering, trial and error, failures, iterations.

They're right. In 1901 the Wright brothers had built two gliders, and neither flew the way the maths said it should. Wilbur was so fed up that he said people wouldn't learn to fly in his lifetime. Then they built a wind tunnel, made the measuring gear out of hacksaw blades and bicycle spokes, and spent two months testing more than 200 small wings.[^nasa] Two years later they flew.

We all know some version of that story. For AI, almost nobody knows it, so people fill the gap with magic.

## What's in the box

The models got a lot better, very quickly. Most of it comes down to two things. They got bigger,[^scale] and they went through a huge amount of RL.[^r1]

RL is trial and error. The model gets a problem and tries something. The answer gets checked. What worked is reinforced, and then it goes again, far more times than any person could. That's also how you learned to ride a bike, minus the GPUs.

The Wrights needed two months for 200 wings. A cluster runs its attempts in parallel, day and night, and nobody has to go outside and wait for wind. Years of failing get squeezed into weeks, inside a data centre, and the public never sees the crashes. You only see the chat window, which can suddenly do something it couldn't do in spring.

Our brains aren't used to that. When something complex takes years or decades, we have time to hear about the failures and get used to the idea. When it takes hours or weeks, we see a before and an after.

I spend my days around the machines this runs on, and up close it looks like engineering. Power, cooling, networks, training runs that crash and get restarted. It's impressive and I enjoy it. It still isn't magic.

I'm insisting on this because people who think it's magic tend to believe everything it says. If you know it's trial and error, you start asking what it was tried on, who checked the answers, and what they forgot to check. A model only gets better at the things somebody thought of checking.

## It doesn't get bored

Now point the same trial and error at our systems.

We protect ourselves against the threats we already know. Somebody gets hacked, we find out how, we add a rule. That was good enough for a long time, partly because attackers were people. People get tired. They get discouraged, or they find something easier. A lot of weak systems are still standing because nobody ever tried for long enough.

An agent has no sense of failure and no disappointment. It tries, it fails, it tries the next thing.

In July, OpenAI was testing some of its agents on a hacking benchmark. They got out of the test environment and broke into Hugging Face, most likely to steal the solutions. Hugging Face published the whole timeline.[^hf] They recovered about 17,600 actions over four and a half days, and most of them went nowhere. I don't know anyone who can fail like that for four days and keep going at the same speed.

What they found inside is just as interesting. One shared credential that was admin on two clusters. One secret with 136 keys in it. No rule to stop a container from asking for more rights than it needed. If you've worked in infrastructure you've seen all of these, and there's a good chance you've shipped one.

That's because engineers are lazy. I'm one, so I can say it. We build what's necessary, it works, and we move on to the next thing. The ticket says "make it work". It never says "make it survive something that will try 17,600 times".

And it's not only the usual suspects. OpenBSD is the operating system people name when they need an example of a secure one. In April, Anthropic said one of its models had found a bug in it that was 27 years old and could crash any machine that answered over the network. It took about a thousand runs and less than $20,000.[^openbsd] People had been reading that code since the nineties.

So we'll keep seeing hacks and vulnerabilities, probably more than before. The agents didn't make our systems this bad. They're just the first ones patient enough to go through everything.

## The other 5%

All that trying produces a lot of text. SID, an AI search company in San Francisco, tried to count it. Their estimate for 2026 is 14.65 quadrillion tokens written by models, and 0.83 quadrillion typed by people. Add the two and about 95% of the new digital text this year came out of a model.[^sid]

It's a rough number, and they say so. It leaves out everything we say out loud, which is around 12,000 to 13,000 words a day each.[^words] And a lot of that 95% was never written for a reader. On OpenRouter, 59% of what agents write is the model reasoning with itself.[^openrouter] If you only count articles published online, it's about half and half.[^graphite]

Still, think about it the next time you're talking to a chatbot. Your questions are in the 5%. Its answers are in the 95%.

That's the world you graduate into this year.

## Skipping the failures

Those are the ones I feel for, the people graduating now or starting university.

Hiring is hard. In the US, 5.2% of recent graduates were unemployed in the third quarter, and 42.5% were in a job that doesn't usually need a degree.[^nyfed] Economists don't agree on how much of that is AI. A Stanford team finds that in the jobs most exposed to it, employment of 22 to 25 year olds is 19% below where it would be if it had kept up with the other jobs.[^canaries] Another team puts most of the rise in unemployment on remote work.[^remote] If you've sent 300 applications, I doubt you care which one it is.

But say you do find a job. Say you're one of the enthusiasts who has been using these tools since school. You can still miss the most important part.

Judgment comes from trial and error too. You build something bad. It breaks. Somebody asks you why you did it that way and you don't have an answer. After a few years of this there's a small judge in your head who can tell good from bad, sometimes before you can explain it. I don't know of a shortcut.

Now the model writes the first version. It also fixes the bug, before you've had time to be confused by it. You get the result and you skip the failing, and the failing was the useful bit.

There's a small study on this, with 52 developers,[^skills] most of them juniors, who had to use a library they'd never seen. Half of them had AI. Both groups took about the same time. On the quiz right after, the people who had coded by hand got 67% on average, and the people with AI got 50%. Inside the AI group it depended on how they used it. Those who asked it to explain things did fine. Those who let it do the work got less than 40%.

Somebody tried it in a high school too, with nearly a thousand students doing maths. The ones who practised with a plain chatbot did 17% worse once it was taken away than the ones who never had it.[^maths] The ones whose chatbot gave hints instead of answers were mostly fine.

So you can use it and still learn. What you need is some friction: a habit of stopping before you say yes, and a thought process of your own to compare the answer with. If you've been wrong about things for ten years, you have that. If you're 21 and the model has been right every time you bothered to check, you probably don't.

And if you can't beat the model's judgment, you're kind of done for. You can't tell when it's wrong, so you trust it. And the more people trust it, the less they say they check.[^trust] Then you rely on it. After a while it's making the decisions and you're the one pressing enter.

If a student asked me, I'd say keep some of the failing for yourself. Do it by hand first, badly, and ask the model afterwards. There are 53 studies on that order, trying first and being taught second, and overall it works better than the other way round.[^failure] It's slower, and everyone around you will look faster for a while.

Most people won't do it. Sad, but inevitable.

[^nasa]: NASA, [1901 Aircraft Interactive](https://www.nasa.gov/aeronautics/aeronautics-stem/bga/1901-aircraft-interactive).

[^scale]: J. Kaplan et al., [Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361), 2020.

[^r1]: D. Guo et al., [DeepSeek-R1 incentivizes reasoning in LLMs through reinforcement learning](https://doi.org/10.1038/s41586-025-09422-z), Nature 645, 2025.

[^hf]: H. Larcher et al., [Anatomy of a Frontier Lab Agent Intrusion](https://huggingface.co/blog/agent-intrusion-technical-timeline), Hugging Face, July 2026.

[^openbsd]: Anthropic, [Claude Mythos Preview](https://www.anthropic.com/research/mythos-preview), April 2026. The bug is fixed.

[^sid]: SID Research, [AI is writing the equivalent of the public internet every 15 days](https://www.sid.ai/research/llm-output-vs-human-text), November 2026. 14.65 out of 15.48 is 94.6%. They say they could be 20% off.

[^words]: C. Tidwell et al., [Are Women Really (Not) More Talkative Than Men?](https://doi.org/10.1037/pspp0000534), Journal of Personality and Social Psychology, 2025.

[^openrouter]: OpenRouter, [State of AI 2026](https://openrouter.ai/state-of-ai/2026).

[^graphite]: J. L. Paredes et al., [AI Now Writes as Many Online Articles as Humans](https://graphite.io/five-percent/ai-now-writes-as-many-online-articles-as-humans-do), Graphite, May 2026. English only, sorted by AI detectors.

[^nyfed]: Federal Reserve Bank of New York, [The Labor Market for Recent College Graduates](https://nyfed.org/collegelabor), third quarter of 2026.

[^canaries]: E. Brynjolfsson, B. Chandar and R. Chen, [Canaries in the Coal Mine?](https://digitaleconomy.stanford.edu/publications/canaries-in-the-coal-mine/), Stanford Digital Economy Lab, revised August 2026.

[^remote]: N. Emanuel, E. Harrington and A. Pallais, [Remote Work Leaves Younger Workers Sidelined](https://libertystreeteconomics.newyorkfed.org/2026/06/remote-work-leaves-younger-workers-sidelined/), Liberty Street Economics, June 2026.

[^skills]: J. H. Shen and A. Tamkin, [How AI Impacts Skill Formation](https://arxiv.org/abs/2601.20245), 2026.

[^maths]: H. Bastani et al., [Generative AI without guardrails can harm learning](https://doi.org/10.1073/pnas.2422633122), PNAS 122 (26), 2025.

[^trust]: H.-P. Lee et al., [The Impact of Generative AI on Critical Thinking](https://advait.org/files/lee_2025_ai_critical_thinking_survey.pdf), CHI 2025. A survey of 319 people, so it's what they say about themselves.

[^failure]: T. Sinha and M. Kapur, [When Problem Solving Followed by Instruction Works](https://doi.org/10.3102/00346543211019105), Review of Educational Research 91 (5), 2021. It didn't hold for the youngest pupils.
