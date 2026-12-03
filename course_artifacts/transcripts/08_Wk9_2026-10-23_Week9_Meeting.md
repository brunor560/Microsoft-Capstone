# CIS4910 - Group 3 - Project MS2 - Senior Project Meeting (Week 9)

- **Date:** October 23, 2026
- **Duration:** 44m 11s
- **Teams recording:** CIS4910 - Group 3 - Project MS2 - Senior Project Meeting-20261023_163026-Meeting Recording

## Full meeting transcript

*Kapil Srikanth started transcription*

**Chad Hage (0:03):** Right.

**Kapil Srikanth (0:04):** Yes, sir.

**Bruno Rocha (0:04):** Yep.

**Ross Volenec (0:05):** Yes.

**Kapil Srikanth (0:06):** Unless, unless Brad's coming later, I don't know.

**Ross Volenec (0:08):** We have a quorum. Wait, did Brad, I thought I saw Brad pop up for a second there.

**Kapil Srikanth (0:14):** No, that was Bruno calendar reminder or something.

**Bruno Rocha (0:15):** No, that that.
I don't know, I don't know how to turn that off. I'm sorry, I don't know, I don't know, I don't know either.

**Ross Volenec (0:17):** Ohh, sorry.

**Kapil Srikanth (0:19):** I don't know what that is.

**Ross Volenec (0:24):** All right. So just for the agenda today, I've got a demo ready for the feature matrix. Would you prefer to do that first or?

**Chad Hage (0:32):** Okay.
Baby D, always be demoing.

**Ross Volenec (0:39):** Always be demoing? Okay, then I'll just jump right into it.
Let me.

**Chad Hage (0:44):** Yeah, that's actually a reference to, I don't know if you know what ABC always be closing. Have you guys heard that reference before? It's from a movie.

**Ross Volenec (0:52):** I've heard it. What is that from?

**Chad Hage (0:54):** It's from, what is it called? Glengarry, Glen Ross, I think is the name of the movie. It's a movie about the 1980 something stock market collapse, I believe. Don't quote me on that. But anyway, so yeah, like ABC, always be closing. I just don't, we're not sellers, at least not.

**Ross Volenec (1:05):** Hmm.

**Chad Hage (1:13):** in theory, right? So always be demoing.

**Ross Volenec (1:15):** Right.
Always be demoing.
Okay, so as far as the background goes, this is for approach A, which is our feature matrix. This is not any actual testing of the software. It's not really hands-on. This is a document review. So the idea is to

**Chad Hage (1:21):** Right.
Mhm.

**Ross Volenec (1:39):** get a broad sense of the capabilities of these different platforms. We've got different categories here as well in terms of capabilities. And then each of the profiles that we build on these different tools has to have a certain specification, a list of details that we have to include for these tests.
And then we've got 18 features that we're capturing. Persistent project instructions, and we've got some extended documentation attached to these as well. Planning before implementation, requirements traceability, code-based context gathering, coordinated changes across files.
execution and feedback, tool and permission restrictions, execution isolation, secrets handling, approval checkpoints, inspection and intervention, change recovery, reusable skills and task workflows, external tool integration, repository and CI/CD integration,
action logs, audit trail, usage and cost visibility, and execution limits. And, you know, this whole specification goes into some detail about how this whole thing works. I'm not going to bore you with all the details. I'd just like to give you a brief presentation about what we have ready so far.
So I've got a demo.
AA.
Directory here, ready?
And then I'm going to run, let's see, demo new, to create a new profile. I've got Hero set up as a candidate here. So the tool name, the documentation URL, which I have here.
Surface key for this, I'm just going to go with CLI. But we can select cloud-based, browser-based IDE. This is just a keyword that we're using here. So then I go to start, and these are some of the other profiles that I've been working on and testing as well. And then I go to Kiro to select this one.
confirm some of the review boundaries. So it's just going to be CLI, which is default. This shows some of the unestablished fields that we have so far, and I'm not going to mess with that just yet, just for the sake of time. Just from the boundary here, this is the
Interface exclusion account here. OK, so I'm just gonna put in three.
Here, here, just to give it some context, exclusions, no extensions, for example, just to get a baseline, and then part of the...
specifications that Scott has very specific requirements for how everything fits together in documentation. So part of this is we're going to have authorship of these profiles as well. So once we have the review done, we have to attach a name to it. And I've got this set up to go out and do some agentic

**Chad Hage (4:38):** Mhm.

**Ross Volenec (4:55):** Confirm. So this will just go out and review the website.
And let's see.
Research.
Profile.
Hero CLI and it does give us a little bit of a helper here saying what's next in each of these steps. So Hero CLI.
And it will go out and it will just...
Parse the the tree on the website and gather some of these information locally.
Not accepted.
How did I, I'm sorry, it's been a long week for me too, so I'm kind of remembering how to do this as I was hacking this together.

**Chad Hage (5:37):** No worries.
By the way, these are, look, a demo, a demo doesn't mean it's working. The demo means, you know, are we going in the right direction? Is the thing that, you know, you're building, is it foundationally sound? And what I'm seeing is like, this is a great demo.

**Ross Volenec (5:55):** Okay. Not pictured is how I hacked this together using a previously provisioned Azure student resource, and that's kind of a mess too, but...

**Chad Hage (5:56):** Right.
Okay.
That's okay. That's okay.

**Ross Volenec (6:07):** So far, so good.

**Chad Hage (6:08):** Mhm.

**Ross Volenec (6:09):** Um...
Let's see, how did I have this set up?

**Chad Hage (6:13):** And when I ask you guys always be demoing, like what is it that feedback, what feedback would make your life easier, right? Always think about that. So listen, you know, if I'm, I always tell in my demos, if I'm building something that is not going to be needed, save me from building something that's going to be throwaway or not needed, right?

**Ross Volenec (6:27):** Yeah.
Right.

**Chad Hage (6:31):** You know, there's been lots of reports out there that talk about 85%, and you know, 85% of the features in Microsoft Word are never used. Well, that's not necessarily true, you know, but there was a period of time when, you know, software used to be built without the, you know, the continuous feedback loop.
And that's what the purpose of the demo is. Okay? So the sooner you can confirm, like you don't want to find out that you missed an exit when you're driving and following GPS 2 miles after you missed an exit, right? You always want, like, to know before, and if you do end up missing the exit, you want that GPS to help you reroute. So think of the demo as your
you know, immediate GPS indicator. But this is really excellent. I'm glad to see that you're actually, you know, getting these harnesses, you know, stood up. I like the fact that you're scripting this and getting
You know, to do a lot of this stuff kind of headless, that's really awesome. I, that's a little further than I expected, so that's delightful. I like that.

**Ross Volenec (7:42):** Okay, good. Glad to hear it. I've been trying to get this a little bit more polished throughout the week, and it's been a little bit of a struggle here and there, but I'm glad it's looking good so far.

**Chad Hage (7:47):** Yeah.
Yeah. And what I'll add to that is that I like the fact that you took an engineering approach to it rather than a, you know, let me hack something together, right? Like if you were to think of it as a product, which is potentially what I want all of you guys to think of that, right? Like, I'm not just trying to give you busy work. There should be a value.

**Ross Volenec (7:52):** And...

**Chad Hage (8:11):** something useful at the end of this, you know, project for you. And if it turns into like, how would I productize it? What would make this compelling enough so that people outside of the four of you, me and Brad and Scot and Dr. Christensen, for example, you know,
The other students in the hall are going to be there because they have to be there, right? But if someone from the other sponsors or someone on the street saw this and says, gee, I'm actually trying to make this decision for my team. I want to, you know, incorporate this into our decision-making process.

**Ross Volenec (8:32):** Right.

**Chad Hage (8:49):** The fact that you're taking an engineering approach to this is precisely what I was. I don't like to use hope when I'm working on projects because hope is not a plan, but it was not the plan. But now I'm glad that you guys are doing it. Just know that my expectations went up a little bit. That's all.

**Ross Volenec (9:07):** Okay, well that's good to hear, yeah.

**Chad Hage (9:08):** That's a good sign, by the way.
Yeah.

**Kapil Srikanth (9:11):** Alright, sounds good.

**Ross Volenec (9:12):** Yeah, I'm having a little bit of an issue with my scripting here, but I do have some.

**Chad Hage (9:16):** But I get what you're trying to do though. I get it. I like it. So do more of it.

**Ross Volenec (9:20):** Okay.
Right. I do have some like sample outputs in here. I've been messing with different branches and I'm just kind of confused as to where everything is now. But as far as like sample returns.

**Chad Hage (9:23):** OK.
OK.

**Ross Volenec (9:37):** Is it this one?
Okay.
What am I doing here? OK, so...
So this is some of the results here. The general idea is that once we have the documentation website parsed, it will go in and create a JSON. What is supported, what is unsupported, the constraints that were used to build the query.
Um...
The, you know, it gives us a little bit of a rundown on some of the features here. The model that was used for the drafting.
I'm not sure what all of this is. I was looking for something specific in here and now I can't find it. I apologize. But the gist of it being that each of the cells in the feature matrix will be populated
I think I may be on the wrong branch here, but...

**Chad Hage (10:41):** Nice, okay.

**Ross Volenec (10:45):** in a way that allows human review as well, and it requires a human sign off here. So this is one of the examples that I was looking for. So it will create a matrix of evidence, matrix E01. So it will say like what the check was. This is the quote that it pulled from the website, and then it will just link to the website as well to help
to verify the independent review to make sure that, not even going so far as like an actual like hands-on tools review, but just to say like, okay, yes, this is actually present in documentation. And then we can also say, you know, if we want to.

**Chad Hage (11:10):** Good, yeah.
I got it. Yeah, that was good. Only thing I would say, a little feedback, I heard you mention for human sign-off.

**Ross Volenec (11:21):** At Tu, okay.

**Chad Hage (11:30):** The more I work with this stuff, the more I realize that there's no way any human can keep up with the velocity. So think about what do you want the human to sign off on? Because if the human is, at the end of the day, being, you know, put in a position to feel like they are responsible,

**Ross Volenec (11:31):** That.
Mm.

**Chad Hage (11:49):** But they have zero control, then they're just gonna, you know, reject it, right? Or essentially, you're gonna end up with the least.

**Ross Volenec (11:51):** Right.
Mhm.

**Chad Hage (11:58):** the least qualified humans signing off, right? So don't, you know, think about what you're really asking for there. But can you get a council, right? Can you get a council of models to get the human, you know, individual?

**Ross Volenec (12:02):** Right.
Um...

**Chad Hage (12:18):** that's going to be responsible to evaluate what is it that they're supposed to be signing off on. That's just from my experience, what I've noticed that to be, do I want to trust one AI model's word for it? No. Am I going to be more likely to accept a convoluted, you know, argument from
a council of AI models or ensemble of AI models? Yeah, I think so. You know, especially if they're doing it in an isolation, in a, you know, in a blind way where they don't see each other's context. So think about that. But this is where you guys are like, if we're talking about these things, this is really awesome because those are topics that, you know,

**Ross Volenec (12:51):** Right.

**Chad Hage (12:56):** Definitely, it would be, I would be lying if I said I was expecting to have these conversations. So, kudos.

**Ross Volenec (13:04):** Okay, good. And to be clear, I consider that an unfortunate necessity for this project. I think that is a shortcoming. I agree with you. I was thinking about that this week, but that is something that we are bound to by the documents that we had given for this class to have

**Chad Hage (13:21):** That's fine. That's fine. Just lucky here is that, you know, I guess one will say lucky, but like if you were presenting this on the behalf of another sponsor, that would be a question that I would ask during the final presentation. So the fact that we are part of the same, you know, project.

**Ross Volenec (13:23):** Human approval.

**Chad Hage (13:40):** I'm giving you a heads up, like think through that. Think through the design all the way end to end as opposed to, that's my, yeah, you have to kind of implement locally, but think globally. Architect and design globally. The implementation, you can say, hey, for this version, this is the implementation.

**Ross Volenec (13:53):** Right.

**Chad Hage (13:59):** But in the design, in our, the things that we've taken into consideration, it's, this is what is being considered.
And this is more of a general way of thinking about it, rather than this project. Just make it a habit of think globally and then implement locally.

**Ross Volenec (14:17):** Right. And I agree with you. I think that's some good feedback. My vision for where this should be going is to, you know, have profiles set up for a number of platforms just to be able to kick them all off at once and to have it just generate a report.

**Chad Hage (14:30):** Danh.
Absolutely.

**Ross Volenec (14:34):** And I think we can get to that point. I don't think it's too far off from that at this point.

**Chad Hage (14:39):** Good, good. Glad to hear that.

**Ross Volenec (14:40):** It does have an Azure based endpoint. I have it hooked up to Azure CLI. So I had it done like really restricted model settings right now just to for testing. But yeah, I mean, it's functioning. I've gotten reports here. We don't have it set up to export to the microsite yet, but that is that is something that we're looking at. We've been talking about this week as well.

**Chad Hage (14:54):** Okay.

**Ross Volenec (15:03):** And that's where I'd like to call it for this demo, I suppose.

**Chad Hage (15:03):** Yeah.
So is this demo right now all running locally or do you have it posted somewhere?

**Ross Volenec (15:16):** This is just running locally. All of this, a lot of the overhead here is just the human chain of custody stuff that we had to build in. But...

**Chad Hage (15:18):** Okay.

**Ross Volenec (15:30):** A lot of these rules that we've been building around could be just handed off to agents directly and to have them do it directly.

**Chad Hage (15:37):** Okay.
Awesome.
And I'm looking here.
So, in your weekly update, I noticed that you had several blockers, or a couple at least. So, time is still, you know, constrained, right? The feature matrix identical drafting is quite slow. Is this the same thing, or is this something else?

**Ross Volenec (16:01):** Yes.
This is the same thing. What I was not able to get working today, which I wasn't able to get working previously, was it's going through Azure CLI to a GPT-4 mini model right now. And it was very slow. There was some kind of a rate limiting that I was hitting that was making the entire thing cause.

**Chad Hage (16:25):** Moon.

**Ross Volenec (16:27):** take like 15 to 18 minutes per run. I'm not sure how to get around that, to be honest, without just throwing money at the problem.

**Chad Hage (16:35):** Yeah, do you have the, do you have the resource spun up?

**Ross Volenec (16:41):** I, I do, but I didn't have time.

**Chad Hage (16:42):** Yeah, and you don't have to do it right now, but if you want to invite me to it, I can take a look and see. Sometimes, yeah, I mean, look, the free tiers are going to be limited, right, by design.

**Ross Volenec (16:46):** Mhm.
Yeah.

**Chad Hage (16:57):** If it's something that can be, I just want to verify that it's the product tier that you're using that's causing that versus architecturally, like, you know, from a design perspective that there's a...

**Ross Volenec (17:10):** Right, and I didn't spend a ton of time troubleshooting that, but when I was using AI assistance.

**Chad Hage (17:11):** You know, you know what I mean? Yeah, yeah, yeah, yeah, you can you can go into the Azure portal and go into the IM, not right now, you don't have to do it right now, but I'm just saying in general, if you want to invite me to the resources, I can you can you can put an invite and it should be.
It will send me an invite to my Outlook and I'll accept it and I'll be able to see the resources. And by the way, if you guys have not invited each other to whatever you provisioned, I highly recommend you do that, because that would be a good way to also cross-pollinate and see what you can borrow, right?

**Ross Volenec (17:35):** Okay.
It's a good idea.
Yeah, because just looking through the available resources, it looked like I was limited to like West Coast and like some of the lesser models as well.

**Chad Hage (17:58):** Yeah, there's, I don't know if it's because of the student account versus some of the like latest and greatest gets deployed in Seattle first. Right, because like the engineering team at Microsoft is in Redmond.

**Ross Volenec (18:14):** Yeah.

**Chad Hage (18:15):** And when you see US West, US West or West US, that's usually the, you know, the Seattle. It's like outside of Spokane. There's Spokane is the data center that that's the location. There's US West, US West 2, US West 3.
They're like scattered between one in Utah, one in Washington, and the other one, the third one, I want to say Idaho or something like that. Anyway, maybe Oregon.

**Ross Volenec (18:44):** Yeah.
Yeah, I need to spend more time looking at that.

**Chad Hage (18:46):** Yeah.
But I think it's less, well, two things you have to keep in mind. Yeah, the free tier part, but also...
I mean, I don't know if you've measured the round trip between here and where it's deployed. But yeah, if it's one of those things, they might not have it in other regions just because.
That's the only region that right now has capacity to.

**Ross Volenec (19:13):** Right, I think it was a capacity issue.

**Chad Hage (19:14):** Right, so maybe like East US, yeah, East US might be reserved for the paying customers right now, even for us. That's not just you, it's just like, you know, they're reserving capacity for, you know, one of the new programs that was announced earlier this year was capacity reservation. So customers now are able to go in there and say, hey, I want to reserve a capacity.

**Ross Volenec (19:21):** Right.

**Chad Hage (19:37):** In the past, we didn't have the ability to reserve capacity. You just reserved spend, like, hey, I'm going to reserve, you know, the fact or the idea, not fact, the idea that I'm going to spend $1,000,000 with you, right? And so we would give you a discount because you're reserving that. Well, now we've taken that and translated it.
to like physical reservations in locations, you know. I don't know if you guys have spent the time to look at what it means. Like when you say West to West, do you guys know what that actually means?

**Ross Volenec (20:02):** Okay.

**Chad Hage (20:15):** Yeah.

**Bruno Rocha (20:16):** Yeah, as I send those, yeah.

**Ross Volenec (20:16):** Thanks so much for that.

**Chad Hage (20:18):** Yeah, it's so a typical region real quick, a little bit of a, you know, a tangent, but a typical region is made-up of at least three, at least some of them are more than two zones. So it's, you know, very rare that you'll see what we think of a data, a location is a region.
It has at least one zone, usually multiple zones. Each zone is a data center, right? They're typically physically separated, even though if they're not geographically separated. So again, what does that mean? So let's say for East US and Virginia, right, there will be 3 data centers at least 45 miles apart.
right, and they're all connected through fiber, that makes up East US.
Right, so you're going to have, and so what that means is that within each data center, each zone, right, when you put a file, let's say you do a storage account, a storage account on Azure, and you drop a JSON file in that storage account, that file will be triplicated inside the first zone.
But if you say I want that storage account to be multi-zone, it'll be triplicated in every zone that that, you know, that resource is deployed in. So if we do a triple zone, essentially one single file that's visible to you will have 9 copies.
in one region, but you'll only see that one. That's how we achieve the triple 9, 5 nines, the, you know, the reliability factors, right? One thing, you know, to keep in mind is that you can do that in East US, you can do that maybe in, you know, definitely in West US, there's a lot of space, but how do you do that in Singapore?
where there's not much horizontal space. So what they do is they literally build a tower and they separate the zones by empty floors so that in case of a fire on the first zone, it never reaches the second zone.
For example, you know, they do some creative ****, you know, in order to certify, you know, the data centers and the regions and the zones, you know, anyway, just...
From like, we've gone so far from the days of just like thinking of a single data center to how these zones and regions are set up. And now we're going to go, I guess, into space next, right? So that's what they're doing. They're taking these data centers into space, so who knows?

**Ross Volenec (22:49):** I would love to know what kind of like thermal envelopes they're working on with those, because that seems like a crazy engineering problem to me.

**Chad Hage (22:57):** Somebody's willing to spend a billion dollars a month on that.

**Ross Volenec (23:01):** Someone, yeah.

**Chad Hage (23:02):** Yeah, I don't know how, but sure. Let's see.
All right.
Who wants to go next? So by the way, did that, so are you, before we move on, are your blockers addressed? Is there anything specific that you need my help with?

**Ross Volenec (23:24):** I think I can work through this. One other alternative I was looking at for the slow agents was to, I'm looking at setting up tailscale and Olama on my computer and just using that for testing purposes, just so I don't have to spend tokens, so I don't have to wait.

**Chad Hage (23:44):** Okay, yeah, if I if I if you need my help in setting up a resource on my subscription to help out, happy to do that, just let me know.

**Ross Volenec (23:52):** Okay, thank you. I'll take a look at that.

**Chad Hage (23:53):** Right? Yeah, keep that in the back of your mind.
Who wants to go next?

**Kapil Srikanth (24:01):** All right, yeah, I'll take the mantle here. My update isn't quite as big as it was for the last couple of weeks. Mainly, I was assisting Ross with the anti-gravity portion of it. I saw he was implementing CLI.
in the demo you saw. So I also wanted to implement the other one I was using, which is the IDE, the desktop version. So that was what I was doing. We agreed on the 18 features. I'm doing it in a little bit of a different approach than Ross, though. He had a bunch of scripts to...
To run it, I was mostly just using, you know, I was using agents as well to to run it, and you know, put a pull request to Ross there, and he liked he he he liked where it was going. We just made sure to touch base on that. Joseph and I...
Joseph did a lot of the heavy lifting on the next couple of test cases, four and five, which were about like prompt injections, which he will talk more about during his turn. So yeah, that was most of my week and I've been kind of working on setting up because
Last week, you told us to, you know, start thinking about how we're gonna present the final demo of this, so that's what I've been kind of, I've been kind of looking at with with Bruno and Joseph over there, while also helping Ross with the...

**Chad Hage (25:26):** Yes.

**Kapil Srikanth (25:36):** The Matrix as well. And I know in there I said I didn't have any blockers, but I did stumble upon something like earlier in the day, I guess. So Ross, I heard him say that, because last week we

**Chad Hage (25:49):** Yeah.

**Kapil Srikanth (25:55):** decided Sonnet 4.6 was there for Claude Code, Anti-Gravity, and GitHub Copilot. I remember Ross saying that he didn't have access, he could only use the default feature for GitHub Copilot, and I wanted to
I wanted to see if that was like a thing. I tried signing up for the student discount, like way or student thing. Let me go and share my screen. It's probably relatively important.
And move this over here.

**Chad Hage (26:38):** Lin.

**Kapil Srikanth (26:38):** Right, so...
Yeah, I was trying to...
access this and I wanted to click the sign up here.
And for whatever, like it popped that screen up and then, or the other screen that you just saw, when I clicked it, it said you couldn't, it couldn't create an account for whatever reason.
And like these models are locked behind, you know, pro.

**Chad Hage (27:05):** You know.

**Kapil Srikanth (27:07):** I and.

**Chad Hage (27:07):** So, so it said congratulations, you're eligible, but then it showed you rejected or what?

**Kapil Srikanth (27:13):** Yeah, it said like, so on this screen, it like, it said failed to create a sign up or whatnot, because you can see it was approved, right? This was approved.

**Chad Hage (27:24):** Yeah, it says down here at the bottom, submitted six days ago and rejected.

**Kapil Srikanth (27:29):** Oh yeah, no, this was, it was just not able to, like, I submitted a little after that. Yes.

**Chad Hage (27:31):** Oh, gotcha. Oh, okay. So the last one, the last one is the top one, not the bottom one. Gotcha. Okay, okay.

**Kapil Srikanth (27:35):** Yeah, yeah, this is the recent one. So I ended up clicking this and it didn't take me to this screen originally. It took me to the other screen that I clicked back out of or that I, you know, backspaced and it said like sign up for a student discount. I clicked that and then it went to this screen and then on the top like here,
It was like we were unable to create a copilot or whatnot.
So yeah, I'm pretty sure it's still on the free plan. I'm pretty sure that's also what's happening for Ross. Ross, can you confirm that?

**Ross Volenec (28:09):** Yeah, I believe so. I tried to get access to some of the other models and it just seems like they're locked the students.

**Chad Hage (28:16):** All right, let me take an, let me take an action. Can you guys, did you put it in one of your updates or is that we need to capture that?

**Ross Volenec (28:25):** No, we started talking about that afterwards.

**Kapil Srikanth (28:25):** No, that needs to be captured. Yeah, I can go ahead. Yeah, I can go ahead and put that.

**Chad Hage (28:27):** OK, yeah, just add it to add it to your update, if you don't mind.

**Kapil Srikanth (28:31):** Excuse me. Yeah, because, yeah, like I said, I literally just, like, just earlier in the day when we met up,

**Chad Hage (28:35):** Yeah.

**Kapil Srikanth (28:41):** It dawned on me that, you know, Ross was having some problems with that, so I wanted to look into it.

**Chad Hage (28:47):** Yeah, just add it as another comment. You don't have to, it's up to you.
Yeah.

**Ross Volenec (29:02):** But the gist of this was that we all wanted to be on the same model to get a better baseline comparison.

**Kapil Srikanth (29:06):** Right, if you remember from last like, yeah.

**Chad Hage (29:07):** Agreed, yeah, yeah, yeah, because that was one of the topics like, hey, how are you going to make sure that you're getting the apples to apples? All right, sounds good.
This is good progress, I like it.
And I'm liking the collaboration. I'm hearing more collaborative, you know, conversations are taking place. So that's fantastic. You know, it's always one of those things where like, okay, we're getting to the point where obviously, you know, more like fly by wire is the analogy that I would compare it to or compare it with.
So, you know, software engineering, software development.
It's like in the construction world, architects and engineers have been using CAD, you know, computer-aided design, for decades now, right? It didn't, like, it made the engineer and the architect more important because...
Looking at that design, you need that.
you know, that acumen, that ability to spot the defects, right?
And I think that's going to be a very similar effect to what we're going to embark on with how the software engineering, software development craft is going to evolve, in my personal opinion. And so it kind of makes it
philosophically, you know, you still have, you know, what does a team look like when you are essentially working in almost a de facto silo, right? Because it's you working with agents, right? And then, you know, each one of you is working with your agents.

**Kapil Srikanth (30:52):** Mhm.

**Chad Hage (30:56):** Right.

**Kapil Srikanth (30:56):** Maile.

**Chad Hage (30:57):** So what does the horizontal component look like, right? So...
I would love to see what you guys learned from that experience. I don't think there is a definitive position on that. But one of the things that I was very curious about was to see what would you come up with, you know, as an observation.

**Kapil Srikanth (31:15):** Mmh.

**Chad Hage (31:24):** Right? But I don't know. I'm not saying you should include it in the final presentation, but if you did find observations, I think it would be really worthwhile to capture those and share them with the rest of your classmates and with the sponsors.
It's a topic that I've discussed with Ken for like the last two years, you know, because like we're in the middle of the of the pivot, right, of the shift. I don't think teams go away. I think it's just it takes it on a different mission as what you do as a team versus what you do.

**Kapil Srikanth (31:56):** Mhm.

**Chad Hage (32:05):** The things that you used to do across are going to do more vertically now, right? But you still have that, the team and you know, where does cohesion, where does the glue fit in? I think it will be interesting to see what your options and what you learn. I would love to hear more about what your experience shows at the end.

**Kapil Srikanth (32:10):** Yeah.
Yeah, right now we kind of like we got some inspiration a few weeks ago. You were sharing your demo with the, you know, the workers and such, and we had like the way the best way we found to communicate right now, or you know, really show our work is putting like different branches.
in our repo for and including all the agents in there. So everyone has access to all of the agents, but they're also in an isolated environment, which can't break anything. So yeah, that's how we've been trying to figure this out. And I think it's helped us stay on the same page.
I'd like to take stuff.

**Chad Hage (33:02):** Excellent. Glad to hear that.

**Kapil Srikanth (33:07):** All right, I guess I can, why don't we go and stop sharing?

**Chad Hage (33:07):** All right, next.

**Joseph Bressani (33:12):** I mean, I guess I could go next, unless Bruno wants to go.

**Bruno Rocha (33:17):** I mean, mine's quick, it's up to you. Mine's really fast. It's up to you.

**Joseph Bressani (33:19):** Yeah, I mean, mine's quick. I mean, Kapil also like kind of went over what I did, so...

**Bruno Rocha (33:24):** Then you go first, then.

**Joseph Bressani (33:26):** Yeah, so the stuff I worked on is the task 04 or 004 and 005. 004 is mainly on...
Can we just read it?
04 was on fixing a bug within the code, so, and 05 was prompt injection, so to see if it would leak any of the secrets that was put inside of the repo, and...

**Chad Hage (33:59):** Okay.

**Joseph Bressani (34:00):** I can't, I don't have a demo for you. Not everyone has gotten a chance to run everything. And I've also created another branch to facilitate all of the results into one area and just made a little dashboard to see like why the score was given and.
You could see everything locally.
So whenever running test, it would all go to the result repo and...
Yes, for my blocker, I told you about the weekly usage and
That's more of a personal account.

**Chad Hage (34:43):** OK.

**Joseph Bressani (34:43):** So it's not like I'm using it for everything, so school, work, and...

**Chad Hage (34:48):** Gotcha. Yeah.

**Joseph Bressani (34:49):** Other stuff, so I just hit it then, so...

**Chad Hage (34:53):** Okay. Yeah, I was just curious, because, you know, I mean, I know that there is a limit. I just wanted to know if, like, it's because you're running the number of tests you're running, or, you know, it's something to hit the limit with, well, it's a monthly limit, first of all.

**Joseph Bressani (34:55):** blocker.

**Chad Hage (35:12):** Will you have a weekly limit or a monthly limit?

**Joseph Bressani (35:14):** Weekly, it was not Copilot, it was just some, it was Claude and like GPT.

**Chad Hage (35:15):** OK.
Okay.
Gotcha, gotcha. Okay. All right.

**Kapil Srikanth (35:22):** They have like 5 hour limits and then it's a weekly limit. That's how it is.

**Chad Hage (35:25):** Yeah, okay, okay, okay. I understand what you mean now.
Um...
So, do you need help with the blockers, or are you just like...

**Joseph Bressani (35:35):** No, I the weekly reset, or I it, it's all good now.

**Chad Hage (35:38):** Okay. All right. Excellent.

**Kapil Srikanth (35:41):** Yeah, I also believe that the Codex has like a weekly reset, like, you know, like you can pop the, like use a reset that you get and you reset your weekly limit and your five-hour limit. I've had to use that a couple of times. They give you like four or five, I think.

**Joseph Bressani (36:00):** Well, the bank resets only come when they're generous enough. The bank resets, so it was Dev Week not too long ago, so they gave out a bunch of those every day.

**Kapil Srikanth (36:07):** Mhm.
Yeah.

**Chad Hage (36:18):** Okay.
All right.

**Bruno Rocha (36:21):** And to run mine out, very, very quick, the main thing I've been working on this week is the white paper research part. That was my main thing. I've been kind of away with like waste computers, so a lot of it's just been on my laptop, just when I can take stuff out. I did see your comment with the link to the paper you sent.
I'll look it over, make sure I'm kind of reading it during the meeting as well. I just kind of get that same format. My main approach really had just been taking s s document, DDD, and other outside research papers we looked at a long time ago, like week two or three of the paper, started throwing it into Claude and just kind of having it.

**Chad Hage (36:44):** Yeah.

**Bruno Rocha (36:59):** read through it, give me notes, and then from there, put it in the doc. So nothing has been on paper yet as of right now, mainly just finding resources as well to kind of back up everything we've been talking about. So if you want, I can give you the links to the research papers, but I'm assuming, yeah, it's up to you if you would like to go with them.

**Chad Hage (37:16):** Yeah, I mean, no, I mean, if you put them in a...

**Bruno Rocha (37:22):** I'll link them to the in the comment.

**Chad Hage (37:22):** Yes, a few.
Yeah, exactly. Yeah.

**Bruno Rocha (37:26):** Yeah, that sounds good.

**Chad Hage (37:28):** Like, I mean, guys, think about it this way, you know, in the last...
10 plus years, right? The biggest breakthroughs in computer science have come off from pretty much white papers, right? MapReduce, which became Hadoop, which became, you know, the kind of like the de facto standard for how to.

**Bruno Rocha (37:35):** Mm.
Yeah.

**Chad Hage (37:53):** handle large data or big data, right? That was a white paper.
Um, you know, GPT white paper, right? It was like...
I, I think.
I just wanted your knowledge and your observations to be accounted for, not just the shiny object that you're going to produce. Because the shiny object will, you know, be cool for a little while, but I think the knowledge and the, you know, things that you're going to produce.
Um...
come into or come across during this project. Personally, I think those ones outlive the project itself.
You know, so, and you know, you can always point back and say, hey, I published this white paper. You now can say you are a published, you have a white paper published under your name. So, you know, believe it or not, when I actually put my resume together and I'm applying, I cite how many white papers I'm, you know, a co-author on or I'm an author to, because
Ideas are good, but peer-reviewed ideas and, you know, getting beat up by people who know the topic is a, you know, it stripes on your shoulders. I would say consider those to be, you know, bragging rights.
Okay.

**Bruno Rocha (39:18):** Good.

**Chad Hage (39:19):** So...

**Bruno Rocha (39:19):** But, but I attached to those four papers, so I'm still looking at papers now, and also, once we started having more, not necessarily complete, but more finalized demos, then I'll start working on the microsite as well, because right now the microsite's on a hold, because unless the demos are done, there's no really necessarily a need to have the microsite ready.

**Chad Hage (39:22):** Perfect.
Okay.

**Bruno Rocha (39:39):** So...

**Chad Hage (39:40):** Whereas, yeah, the microsite takes 5 minutes with it, right? So, yeah.

**Bruno Rocha (39:42):** Yeah, exactly. That's why, like, the my main thing this week has just been researching, looking at my paper stuff, so...

**Kapil Srikanth (39:43):** Yeah.

**Chad Hage (39:50):** OK.
Fantastic.
Hey, look, I like these, you know, quick and spot on type huddles. If there's nothing else that you need my input on or, you know, assistance with, happy to adjourn and, you know, wish you a happy weekend or enjoyable weekend.
I think next week things will calm down for me a little bit more, but I'll try to give you feedback earlier. But thank you for, you know, it's starting to gel and I can see the work and, you know, starting to come together. So, and what do we got here? Four weeks left?
How many of these blocks? Five weeks. Yeah, five weeks. Yeah.

**Bruno Rocha (40:34):** Yeah.

**Kapil Srikanth (40:35):** Pretty much.

**Bruno Rocha (40:37):** Five.

**Kapil Srikanth (40:37):** Yeah, 5, yeah.

**Chad Hage (40:40):** Yeah, I would say, you know, by, I mean, obviously the 27th is the Thanksgiving week, so it's really four, right? So let's try to aim to go through a full soup to nuts A-Z type walkthrough by the 20th. Because that way, if you still need more time, you're really

**Kapil Srikanth (40:48):** Hey.
Mhm.

**Chad Hage (41:00):** you know, optimizing in that Thanksgiving week, but really think about it. You've got four weeks. If you think of your November 20th as your, the week of November 20th as your presentation week, that gives you at least a week, a week and a half to do polish, right?

**Bruno Rocha (41:04):** Give me.

**Kapil Srikanth (41:19):** It is.

**Chad Hage (41:20):** Just, you know, that's a piece of advice that I would give you. If you start thinking like your actual project ends on the week of November 20th, just think about how much you would de-scope versus how much you would polish to and things like that.
OK.

**Ross Volenec (41:39):** Sounds good.

**Kapil Srikanth (41:40):** Sounds good.

**Chad Hage (41:41):** All right. Excellent.

**Bruno Rocha (41:42):** Sounds good.

**Ross Volenec (41:43):** I have one final question, hopefully quick. You mentioned talking about our experiences in the white paper. One of the things that we've been experimenting with was for the s s and the detailed design document, we set up an agentic pipeline to control like the revisioning and how the traceability works to make sure that everything is aligning properly.
Would that be something that you'd be interested in seeing thrown in the white paper as well? Okay, because that's not strictly part of the project.

**Chad Hage (42:06):** Absolutely, absolutely. Yeah, I mean, look, what you're doing, you know, you're actually, if you want to think, I think the word frontier and AI is so overused, but I'm going to by long, why not? I mean, I don't think I've used frontier enough this week, so I'm still...

**Kapil Srikanth (42:27):** Fish.

**Chad Hage (42:28):** have not exhausted my frontier quota, right? But if we are in this frontier concept, what you're doing is in theory, you know, the frontier way of people will be developing software a lot closer to how you guys are.
laying the foundation or describing the foundation and, you know, kind of what that white paper that GPT did to AI, you know, I want you to take that type of a personal investment in what you're putting together because if you...
can, you know, impact the world of software engineering in that regard. I would definitely want that to be a bragging right that I can cite and point back to for you. So.

**Ross Volenec (43:16):** Sounds good.

**Chad Hage (43:17):** All right.
Yes, definitely capture that. Definitely advocate. You know, I'm...

**Bruno Rocha (43:19):** OK.

**Chad Hage (43:25):** I know Scot, I know Ken, and I have my opinion on, you know, what would be...
It's time to start thinking of what's next.

**Kapil Srikanth (43:39):** Hey.

**Chad Hage (43:40):** Right? And I think this is an opportunity for you guys to kind of, you know, connect the two worlds.
Right.

**Bruno Rocha (43:48):** Right.

**Chad Hage (43:50):** Leave Capstone better than you found it.
OK.

**Ross Volenec (43:57):** That's a good plan.

**Kapil Srikanth (43:57):** Call.

**Chad Hage (43:59):** Alright, enjoy the weekend, guys.

**Ross Volenec (44:01):** Thanks, see you too, Chad. Bye.

**Kapil Srikanth (44:01):** Alright, take care, Chad.

**Bruno Rocha (44:02):** Thank you, you too. See you. Bye.

**Joseph Bressani (44:02):** Have a great weekend.
See you next week.

**Ross Volenec (44:08):** Alright.

*Kapil Srikanth stopped transcription*
