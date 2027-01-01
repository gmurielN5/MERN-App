// Sample content for the demo. The writers are fictional.
// Photos are in client/public/demo and free to use (CC0).

exports.topics = [
  'Art',
  'Design',
  'Film',
  'Food',
  'Music',
  'Photography',
  'Travel',
];

exports.writers = [
  {
    username: 'maya',
    avatar: '/demo/avatars/maya.svg',
    about: 'Paints on weekends. Writes about starting before you feel ready.',
    follows: ['leo', 'nina'],
  },
  {
    username: 'leo',
    avatar: '/demo/avatars/leo.svg',
    about: 'Street photographer, early riser, slow walker.',
    follows: ['maya', 'sam'],
  },
  {
    username: 'nina',
    avatar: '/demo/avatars/nina.svg',
    about: 'Cooks without measuring, listens to records all the way through.',
    follows: ['maya', 'leo', 'sam'],
  },
  {
    username: 'sam',
    avatar: '/demo/avatars/sam.svg',
    about: 'Likes old cinemas, loud posters and very good titles.',
    follows: ['nina'],
  },
];

// Newest first
exports.articles = [
  {
    author: 'leo',
    topic: 'Travel',
    title: 'Walk before breakfast',
    subtitle: 'The first morning in a new place belongs to whoever gets up',
    img: '/demo/morning-walk.jpg',
    likedBy: ['maya', 'nina', 'sam'],
    body: `I have a rule for new places. On the first morning I go out before I have eaten, without a map, and walk until I am hungry.

At that hour a town has not put its face on yet. Shutters are half up. Someone is hosing down the pavement outside a bakery, and the only other people about are going to work or coming home from it. Nobody is selling you anything. For an hour or so, you see the place the way it sees itself.

I don't take many pictures on these walks. I look for three things instead: where the light comes from, where people stop to talk, and where the good smell is. By the time I sit down for coffee I know which way is east, which square will be warm in the afternoon, and where I am having lunch.

Getting lost helps. In one small town I took the wrong road for twenty minutes and ended up on a hill, with the whole valley below me turning gold. It was not in any guide. A man walking past told me it happens every day, as if he were a little embarrassed for it.

You can see the famous things later. They open at ten, and they will wait. The morning won't.`,
  },
  {
    author: 'maya',
    topic: 'Art',
    title: 'Permission to paint badly',
    subtitle: 'The first hundred pictures are for nobody',
    img: '/demo/painting.jpg',
    likedBy: ['leo', 'nina', 'sam'],
    body: `I bought the paints in spring and opened them in autumn. For six months they sat on the shelf looking expensive, and I told everyone I was waiting for a free weekend.

I was not waiting for a weekend. I was waiting to be good.

What finally got me started was a cheap pad of paper and one rule: fill a page a day, show no one. Without an audience, a bad painting stops being a failure. It is just Tuesday's page.

Something odd happens around the third week. You stop asking whether the picture is good and start asking smaller questions. Why did that green turn to mud? What if the sky went on first? Those questions have answers, and the answers are where you get better.

I still paint badly, most days. But my bad paintings are more interesting than they used to be, and now and then one of them has a corner that makes me stop. A bit of yellow that lands exactly right. I cut those corners out and pin them above the table.

If you have a box of something waiting on a shelf, here is my suggestion. Make the worst version today. Make it quickly, and do not photograph it. Tomorrow you will have something to improve, which is more than you have now.`,
  },
  {
    author: 'nina',
    topic: 'Travel',
    title: 'Order what the next table is having',
    subtitle: "How to eat well in a place where you can't read the menu",
    img: '/demo/noodles.jpg',
    likedBy: ['leo', 'sam'],
    body: `The best meal of my last trip had no name. I pointed at the next table, held up one finger, and hoped.

What came was a deep green bowl of broth and noodles, with an egg cut in half and a spoon the size of a small boat. I still don't know what it was called. I do know that the woman beside me watched my first mouthful, nodded once, and went back to her newspaper. I have had worse reviews.

I used to prepare for trips with lists. The ten places you must try, the one dish you can't miss. I ate well, and I ate next to people holding the same list.

Now I look for a short menu, a full room and somebody's grandmother. I go a little early or a little late, when there is time to be patient with me. I learn three words before I arrive: please, thank you and delicious. The third one opens more doors than the other two together.

Sometimes it goes wrong. I have eaten things I would not order again, and once a dessert that turned out to be a condiment. But I remember every one of those meals, and I can't tell you a thing about the ten places on the list.

Point at something. The worst that can happen is a story.`,
  },
  {
    author: 'leo',
    topic: 'Photography',
    title: 'The best light is five minutes from your door',
    subtitle: 'What I learned from photographing one street for a month',
    img: '/demo/street-light.jpg',
    likedBy: ['maya', 'sam'],
    body: `For years I thought good photographs lived somewhere else. In another city, at the end of a long flight, on a mountain I would climb one day.

Then a broken ankle kept me close to home for a month, and I had one street to work with. So I photographed it every day.

The first week was dull. I took the pictures you would expect: the corner, the café, the crossing. By the second week I had run out of obvious things, and that is when I began to see. At ten to seven, the sun comes down the side road and every bicycle throws a shadow three times its own length. It lasts about eight minutes. I had walked through it for years.

Staying in one place teaches you to wait. You find the good light first, then stand there until someone walks into it. Most of the time nobody does. That is fine, because you can come back tomorrow.

Try it with your own street. Choose a stretch you could walk in five minutes, go at the same time each day, and take only ten pictures. By the end of the month you will know where the light falls, and you will never find that street boring again.`,
  },
  {
    author: 'sam',
    topic: 'Film',
    title: 'The smallest cinema in town',
    subtitle: 'Two hundred seats, one screen and no choice at all',
    img: '/demo/small-cinema.jpg',
    likedBy: ['nina'],
    body: `The cinema I grew up with had one screen and showed one film a week. If you didn't like it, you could come back next Thursday.

I complained about this at the time. Now I think it was the best film education I could have had. I saw westerns because it was the week for westerns. I saw a three-hour drama about a lighthouse because it was raining. Left to choose for myself, I would have watched the same adventure film until I was twenty.

These days I can watch almost anything, at any moment, and I often spend the evening scrolling and go to bed. Having no choice was restful. Somebody who loved films had already done the worrying, and all I had to do was turn up.

So I have gone back to small cinemas. I pick the day, not the film. I buy the ticket before I find out what is on, and I don't read a word about it. About one time in three I am bored. About one time in three I walk home the long way, because I am not ready to talk to anyone yet.

If there is a little cinema near you, go this week. Sit in the middle. Let them choose.`,
  },
  {
    author: 'nina',
    topic: 'Music',
    title: 'In praise of side B',
    subtitle: 'Why I went back to playing albums from start to finish',
    img: '/demo/vinyl.jpg',
    likedBy: ['maya', 'leo', 'sam'],
    body: `A record asks very little of you, but it does ask. You have to choose it, put it on, and get up again twenty minutes later to turn it over.

That small effort changed how I listen. When skipping a song takes a walk across the room, you let it play. And the songs you let play are often the ones that stay.

Every album I love has a track I did not like at first. It usually sits somewhere on the second side, a little too long, a little too quiet. Played alone, it makes no sense. Played in its place, after everything that comes before it, it turns out to be the reason for the whole record.

You do not need a turntable for this. You need an album, forty minutes, and your phone in another room. Here is how I do it. I pick something in the afternoon, so I am not choosing when I am tired. I play it in order. I do nothing else, or at most something with my hands, like peeling vegetables.

The first ten minutes feel slow. Then your attention settles, and you begin to hear how one song hands over to the next. Somebody thought hard about that order. It is nice to keep them company.`,
  },
  {
    author: 'maya',
    topic: 'Art',
    title: 'How to look at a painting of nothing',
    subtitle: "You don't have to get it. You only have to stay",
    img: '/demo/abstract.jpg',
    likedBy: ['nina', 'leo'],
    body: `People stand in front of abstract paintings and worry. What is it meant to be? Is it a joke? Is everyone else seeing something?

I worried too, until a guard in a quiet museum gave me the only advice I have ever needed. "Give it two minutes," he said. "Most people give it six seconds."

Two minutes is a long time. For the first thirty seconds I still hunted for a face, or a boat. Then I gave up, and the painting got started. I saw that the orange had gone on first and the blue had been pushed up against it while it was wet. I saw a black line that began fast and ended slowly. Somebody had stood here and moved an arm, and I could follow it, like footprints.

That is all there is to understand, most of the time. Not a secret message. Just a set of decisions left out in the open.

Try it with the next one you meet. Find the last mark that was made. Find the part you would have done differently. Step close until it is only paint, then walk back until it turns into something again.

You may still not like it. That is allowed. But you will have seen it, and that is rarer than you would think.`,
  },
  {
    author: 'sam',
    topic: 'Film',
    title: 'Watch the first ten minutes twice',
    subtitle: 'A small habit that makes every film better',
    img: '/demo/cinema.jpg',
    likedBy: ['nina'],
    body: `When a film ends and I have liked it, I do something that annoys everyone I live with. I go back and watch the beginning again.

Openings are written for two audiences. The first is you, new and impatient, wanting to know who these people are. The second is also you, two hours later, when you know everything. A good opening speaks to both.

The second time, you notice what the film was telling you all along. The colour of a coat. A door left open. A joke that was not really a joke. The ending is often sitting there in the first scene, in plain sight, and the director trusted you not to see it.

It is also the best lesson in storytelling I know. You can watch someone decide what to show, what to hide, and how long to make you wait. Nothing is there by accident, because nobody has time for accidents in the first ten minutes.

So stay when the lights come up, or press play again at home. It takes less time than reading reviews, and you will find more. And if the opening has nothing new to say the second time, that tells you something about the film as well.`,
  },
  {
    author: 'leo',
    topic: 'Photography',
    title: 'Go out when everyone goes in',
    subtitle: 'Snow, street lamps and an hour of cold fingers',
    img: '/demo/snow.jpg',
    likedBy: ['maya', 'nina'],
    body: `It started snowing at four, and by nine the park was empty. That is the moment to put your shoes back on.

Snow at night does half the work for you. It hides the bins and the parked bicycles, and it throws the light of every lamp back up into the trees. A park you have crossed a thousand times turns into a stage with nobody on it. The quiet is part of it too. You can't photograph that, but I think you can tell which pictures were taken inside it.

Three things I have learned with cold hands. Lean the camera on something, a bench or a wall, because the light is low and you are shivering. Make the picture a little brighter than the camera wants, or the snow will come out grey. And keep the spare battery in an inside pocket, close to you. The cold empties them in minutes.

Then pick one lamp and wait. Wait for a dog, a late walker, the first tracks across the white. Or wait for nothing. This bench was the best thing I found all night, and it had no plans to move.

I was home by half past ten with eleven pictures and wet socks. By the morning it had all turned to slush.`,
  },
  {
    author: 'nina',
    topic: 'Food',
    title: 'The soup that is never the same twice',
    subtitle: 'Cooking without a recipe, one pot at a time',
    img: '/demo/soup.jpg',
    likedBy: ['maya', 'leo'],
    body: `People ask for the recipe and I have to disappoint them. There isn't one. There is a pot, an onion, and whatever needs eating.

It always starts the same way. I cook the onion slowly in more oil than seems right, until it is soft and sweet. This is the only step I never rush. Then come the carrots, or the squash, or the last sad parsnip. A handful of red lentils makes it thick. Water covers everything. Twenty minutes later I blend it, or I don't.

The real work is in the tasting. If it is flat, it wants salt. If it is heavy, it wants lemon. If it is fine but forgettable, it wants something on top: toasted bread, chilli oil, a spoonful of yoghurt.

Once you can hear what the pot is asking for, you can cook almost anything. A recipe tells you what worked in someone else's kitchen, with someone else's carrots. Tasting tells you what is happening in yours.

My favourite version had roasted tomatoes and the end of a jar of harissa. I have tried to make it again four times and never managed it. I have stopped minding. It was a good Sunday, and some things are allowed to happen once.`,
  },
  {
    author: 'sam',
    topic: 'Design',
    title: 'What torn posters can teach you',
    subtitle: 'The best design lesson in town is free and peeling',
    img: '/demo/posters.jpg',
    likedBy: ['maya', 'leo'],
    body: `There is a wall near the station where posters go to die. Nobody takes the old ones down. New ones go on top, the rain gets in, and strips peel away until you can see five years of concerts at once.

I go there when I am stuck on a layout, because that wall is an honest critic. Everything delicate has disappeared. Thin type, pale colours and clever little details were the first to go. What survives is big, simple and high in contrast. Half a word is still readable, if the word was strong enough to begin with.

So now I test my own work the same way. I print it small, stick it on the far side of the room and squint. Can I still tell what it is? If I covered a third of it, would the rest hold up? Most of my first versions fail. They were trying to say four things, and a poster has room for one.

The wall teaches something else too. None of those designers planned the result, and it is beautiful. Torn edges, colours that should not meet, a face looking out from behind a circus. Leave some space for accidents. They may turn out better than what you had in mind.`,
  },
  {
    author: 'nina',
    topic: 'Music',
    title: "The loudest thing in my grandmother's house",
    subtitle: 'A wind-up gramophone, and one song at a time',
    img: '/demo/gramophone.jpg',
    likedBy: ['maya'],
    body: `It stood by the window, on the good table, and we were not allowed to touch it. Naturally, it was all we ever wanted.

On Sundays my grandmother wound the handle herself. Eleven turns, never twelve. Then the needle went down, and a voice came out of that enormous horn as if it had been shut in there all week. There was no volume control. If it was too loud, you went and stood in the kitchen.

A record gave you about three minutes. After that somebody had to get up, choose another one and wind it again. So we talked between the songs. We argued about the next one. My uncle always asked for the same waltz, and always said it was for someone else.

I have thousands of songs in my pocket now, and they are very good at filling silence. The gramophone did something different. It made the silence first. Everyone stopped, looked at the same spot on the wall, and listened, because it would soon be over.

It lives with me these days. The sound is thin, it crackles, and it still only has one volume. On Sundays I wind it eleven times. I have never dared to find out what happens at twelve.`,
  },
];
