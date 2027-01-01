// Sample content for the demo. The writers are fictional.
// Photos are in client/public/demo and credited in the README.

exports.topics = ["Art", "Design", "Film", "Food", "Music", "Photography"]

exports.writers = [
  {
    username: "maya",
    avatar: "/demo/avatars/maya.svg",
    about: "Paints on weekends. Writes about starting before you feel ready.",
    follows: ["leo", "nina"],
  },
  {
    username: "leo",
    avatar: "/demo/avatars/leo.svg",
    about: "Street photographer, early riser, slow walker.",
    follows: ["maya", "sam"],
  },
  {
    username: "nina",
    avatar: "/demo/avatars/nina.svg",
    about: "Cooks without measuring, listens to records all the way through.",
    follows: ["maya", "leo", "sam"],
  },
  {
    username: "sam",
    avatar: "/demo/avatars/sam.svg",
    about: "Likes old cinemas, loud posters and very good titles.",
    follows: ["nina"],
  },
]

// Newest first
exports.articles = [
  {
    author: "maya",
    topic: "Art",
    title: "Permission to paint badly",
    subtitle: "The first hundred pictures are for nobody",
    img: "/demo/painting.jpg",
    likedBy: ["leo", "nina", "sam"],
    body: `I bought the paints in spring and opened them in autumn. For six months they sat on the shelf looking expensive, and I told everyone I was waiting for a free weekend.

I was not waiting for a weekend. I was waiting to be good.

What finally got me started was a cheap pad of paper and one rule: fill a page a day, show no one. Without an audience, a bad painting stops being a failure. It is just Tuesday's page.

Something odd happens around the third week. You stop asking whether the picture is good and start asking smaller questions. Why did that green turn to mud? What if the sky went on first? Those questions have answers, and the answers are where you get better.

I still paint badly, most days. But my bad paintings are more interesting than they used to be, and now and then one of them has a corner that makes me stop. A bit of yellow that lands exactly right. I cut those corners out and pin them above the table.

If you have a box of something waiting on a shelf, here is my suggestion. Make the worst version today. Make it quickly, and do not photograph it. Tomorrow you will have something to improve, which is more than you have now.`,
  },
  {
    author: "leo",
    topic: "Photography",
    title: "The best light is five minutes from your door",
    subtitle: "What I learned from photographing one street for a month",
    img: "/demo/street-light.jpg",
    likedBy: ["maya", "sam"],
    body: `For years I thought good photographs lived somewhere else. In another city, at the end of a long flight, on a mountain I would climb one day.

Then a broken ankle kept me close to home for a month, and I had one street to work with. So I photographed it every day.

The first week was dull. I took the pictures you would expect: the corner, the café, the crossing. By the second week I had run out of obvious things, and that is when I began to see. At ten to seven, the sun comes down the side road and every bicycle throws a shadow three times its own length. It lasts about eight minutes. I had walked through it for years.

Staying in one place teaches you to wait. You find the good light first, then stand there until someone walks into it. Most of the time nobody does. That is fine, because you can come back tomorrow.

Try it with your own street. Choose a stretch you could walk in five minutes, go at the same time each day, and take only ten pictures. By the end of the month you will know where the light falls, and you will never find that street boring again.`,
  },
  {
    author: "nina",
    topic: "Music",
    title: "In praise of side B",
    subtitle: "Why I went back to playing albums from start to finish",
    img: "/demo/vinyl.jpg",
    likedBy: ["maya", "leo", "sam"],
    body: `A record asks very little of you, but it does ask. You have to choose it, put it on, and get up again twenty minutes later to turn it over.

That small effort changed how I listen. When skipping a song takes a walk across the room, you let it play. And the songs you let play are often the ones that stay.

Every album I love has a track I did not like at first. It usually sits somewhere on the second side, a little too long, a little too quiet. Played alone, it makes no sense. Played in its place, after everything that comes before it, it turns out to be the reason for the whole record.

You do not need a turntable for this. You need an album, forty minutes, and your phone in another room. Here is how I do it. I pick something in the afternoon, so I am not choosing when I am tired. I play it in order. I do nothing else, or at most something with my hands, like peeling vegetables.

The first ten minutes feel slow. Then your attention settles, and you begin to hear how one song hands over to the next. Somebody thought hard about that order. It is nice to keep them company.`,
  },
  {
    author: "sam",
    topic: "Film",
    title: "Watch the first ten minutes twice",
    subtitle: "A small habit that makes every film better",
    img: "/demo/cinema.jpg",
    likedBy: ["nina"],
    body: `When a film ends and I have liked it, I do something that annoys everyone I live with. I go back and watch the beginning again.

Openings are written for two audiences. The first is you, new and impatient, wanting to know who these people are. The second is also you, two hours later, when you know everything. A good opening speaks to both.

The second time, you notice what the film was telling you all along. The colour of a coat. A door left open. A joke that was not really a joke. The ending is often sitting there in the first scene, in plain sight, and the director trusted you not to see it.

It is also the best lesson in storytelling I know. You can watch someone decide what to show, what to hide, and how long to make you wait. Nothing is there by accident, because nobody has time for accidents in the first ten minutes.

So stay when the lights come up, or press play again at home. It takes less time than reading reviews, and you will find more. And if the opening has nothing new to say the second time, that tells you something about the film as well.`,
  },
  {
    author: "nina",
    topic: "Food",
    title: "The soup that is never the same twice",
    subtitle: "Cooking without a recipe, one pot at a time",
    img: "/demo/soup.jpg",
    likedBy: ["maya", "leo"],
    body: `People ask for the recipe and I have to disappoint them. There isn't one. There is a pot, an onion, and whatever needs eating.

It always starts the same way. I cook the onion slowly in more oil than seems right, until it is soft and sweet. This is the only step I never rush. Then come the carrots, or the squash, or the last sad parsnip. A handful of red lentils makes it thick. Water covers everything. Twenty minutes later I blend it, or I don't.

The real work is in the tasting. If it is flat, it wants salt. If it is heavy, it wants lemon. If it is fine but forgettable, it wants something on top: toasted bread, chilli oil, a spoonful of yoghurt.

Once you can hear what the pot is asking for, you can cook almost anything. A recipe tells you what worked in someone else's kitchen, with someone else's carrots. Tasting tells you what is happening in yours.

My favourite version had roasted tomatoes and the end of a jar of harissa. I have tried to make it again four times and never managed it. I have stopped minding. It was a good Sunday, and some things are allowed to happen once.`,
  },
  {
    author: "sam",
    topic: "Design",
    title: "What torn posters can teach you",
    subtitle: "The best design lesson in town is free and peeling",
    img: "/demo/posters.jpg",
    likedBy: ["maya", "leo"],
    body: `There is a wall near the station where posters go to die. Nobody takes the old ones down. New ones go on top, the rain gets in, and strips peel away until you can see five years of concerts at once.

I go there when I am stuck on a layout, because that wall is an honest critic. Everything delicate has disappeared. Thin type, pale colours and clever little details were the first to go. What survives is big, simple and high in contrast. Half a word is still readable, if the word was strong enough to begin with.

So now I test my own work the same way. I print it small, stick it on the far side of the room and squint. Can I still tell what it is? If I covered a third of it, would the rest hold up? Most of my first versions fail. They were trying to say four things, and a poster has room for one.

The wall teaches something else too. None of those designers planned the result, and it is beautiful. Torn edges, colours that should not meet, a face looking out from behind a circus. Leave some space for accidents. They may turn out better than what you had in mind.`,
  },
]
