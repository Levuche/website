/*
 * What each category's page says beyond its examples (website#447): the
 * words people search for, what to put on a page of that kind, the three
 * examples to open first, a guide to read next, and five questions with
 * answers. The category's own name, people, summary and intro come from
 * @levuche/ui; this is levuche.com's own copy, for people who land here from
 * a search.
 *
 * Plain text only. Nothing that goes out of date or that we can't show: no
 * prices, no counts and no other companies' names (see /pricing for what a
 * page costs). A booking, membership or ticket section links out to where
 * the creator already takes them, so say that, never that Levuche books or
 * bills for them.
 *
 * Keep this file free of `@/` imports, so `node --test` runs it
 * (category-words.test.ts).
 */

export interface PageAdvice {
  title: string;
  text: string;
  /** The gallery's ids of the sections it talks about. */
  sections: string[];
}

export interface CategoryWords {
  /** The H1 and the title in search, up to 50 characters. */
  heading: string;
  /** Under the category's own intro: who else it suits, as they search. */
  suits: string;
  /** What to put on the page, in order. */
  advice: PageAdvice[];
  /** Three examples to open first, and why. */
  best: { slug: string; why: string }[];
  /** One guide on the blog, by its path and what it helps with. */
  guide: { path: string; title: string };
  faqs: { question: string; answer: string }[];
}

export const CATEGORY_WORDS: Record<string, CategoryWords> = {
  food: {
    heading: 'Food blogger and baker link in bio templates',
    suits:
      'They suit a food blogger with a recipe archive, a baker who takes cake orders, a private chef or a restaurant that wants one link for its menu and its reels. Start from one and swap in your own recipes, pictures and words.',
    advice: [
      {
        title: 'Put this week’s recipe first',
        text: 'Most people tap your link because of the video they just watched. Give that recipe the top spot with a big picture, and change it when you post the next one.',
        sections: ['featured-link', 'link-card'],
      },
      {
        title: 'Give your paid work one clear place',
        text: 'A recipe pack, an eBook or a class sells better alone than in a list of ten links. Say what’s inside, how many recipes there are and who it’s for.',
        sections: ['featured-link', 'collection'],
      },
      {
        title: 'Make orders and class places easy to ask for',
        text: 'For cakes, catering or a cooking class, show what one costs and how long it takes, then a button that opens a chat with the first line already written.',
        sections: ['booking-card', 'message-card'],
      },
      {
        title: 'Let the food do the talking',
        text: 'Four to six pictures in the same light tell people more about your cooking than a paragraph can. Say what each dish is in its description, so everyone can follow along.',
        sections: ['image-grid', 'youtube-video'],
      },
      {
        title: 'Answer the usual questions once',
        text: 'Can it be made without eggs? How far ahead do I order? Put the answers you type most often in a short list near the end.',
        sections: ['faq-list'],
      },
    ],
    best: [
      {
        slug: 'tamarind-table',
        why: 'A recipe pack at the top, with buyers’ words and a short list of questions under it. Start here if you sell something.',
      },
      {
        slug: 'mama-ngozi-cooks',
        why: 'The newest video sits right under the name, with links and pictures below. Good if most visitors come from your videos.',
      },
      {
        slug: 'little-bao-house',
        why: 'Hours, a map, a booking and a message button. The one to open for a restaurant, a supper club or a stall.',
      },
    ],
    guide: {
      path: '/blog/guides/sell-digital-products-without-a-website',
      title: 'How to sell a recipe pack or eBook without a website',
    },
    faqs: [
      {
        question: 'What should a food blogger put in their link in bio?',
        answer:
          'Your newest recipe, the one thing you sell, a way to join your newsletter, and links to the places you post. Four or five things are plenty. If someone has to hunt for the recipe they came for, they leave.',
      },
      {
        question: 'Can I put a restaurant menu on the page?',
        answer:
          'Yes. Add a link to the menu you already have, or type the dishes in a Text section so people can read them on a phone without opening a file. For opening hours and directions, look at the local business templates too.',
      },
      {
        question: 'How do I take cake or catering orders from one link?',
        answer:
          'Add a Form with the questions you always ask, such as the date, the number of people and any allergies. The answers arrive on your page’s Answers tab and by email. A Message button works as well, if you prefer to chat.',
      },
      {
        question: 'Do I need my own food photos to start?',
        answer:
          'No. A template opens with sample pictures, so you can arrange the page first. Change them for your own before you publish: the people and dishes in the examples are made up.',
      },
      {
        question: 'Can I send people straight to one recipe?',
        answer:
          'Yes. Give the recipe its own page, or make a short link for it, and use that address in the caption. The rest of your page is one tap away.',
      },
    ],
  },
  fitness: {
    heading: 'Fitness and yoga link in bio templates',
    suits:
      'They suit a personal trainer who takes on clients, a yoga or pilates teacher with a weekly timetable, an online coach or a small studio. Pick the one closest to how you work, then change the words, colours and pictures to yours.',
    advice: [
      {
        title: 'Say who you train, in one line',
        text: '“Strength for beginners over 50” tells a stranger more than “Personal trainer”. Put it under your name, where everyone looks first.',
        sections: ['creator-header'],
      },
      {
        title: 'Show when and where you teach',
        text: 'Students plan around a timetable. Link to your public class calendar, and add a map with your hours if you teach in one place. If you only teach online, say so and leave the map out.',
        sections: ['calendar-embed', 'map-card'],
      },
      {
        title: 'Make the first step small',
        text: 'A free call or a trial class is easier to say yes to than a twelve-week plan. Give it its own card, with how long it lasts and what happens in it.',
        sections: ['booking-card', 'booking-embed'],
      },
      {
        title: 'Let clients speak for you',
        text: 'Two or three short lines from people you’ve trained do more than a list of certificates. Ask before you use their words, and keep them as they were said.',
        sections: ['testimonials'],
      },
      {
        title: 'Write down your policies',
        text: 'Cancellations, late arrivals, what to bring: put them on the page and you’ll stop typing them out in messages.',
        sections: ['faq-list'],
      },
    ],
    best: [
      {
        slug: 'strong-at-home',
        why: 'A session with its length and price, reviews beside it and a message button. The one for one-to-one training.',
      },
      {
        slug: 'breathe-with-kai',
        why: 'Built around a monthly membership, with every perk listed. Good for an online studio or a class pass.',
      },
      {
        slug: 'mobility-lab',
        why: 'A tidy list of links with the newest thing on top. Start here if you post in many places.',
      },
    ],
    guide: {
      path: '/blog/use-cases/website-for-yoga-and-fitness-teachers',
      title: 'A page for yoga and fitness teachers, section by section',
    },
    faqs: [
      {
        question: 'What should a personal trainer put in their link in bio?',
        answer:
          'Who you train, how to book a first session, what it costs, and a few words from clients. Add your newest free workout if you post them. Leave the long story about your training for further down the page.',
      },
      {
        question: 'Can people book a class from the page?',
        answer:
          'They can reach your booking page in one tap. Levuche doesn’t take the booking itself: a Booking section shows the class, its length and its price, then opens the booking tool you already use.',
      },
      {
        question: 'Can I show my yoga timetable?',
        answer:
          'Yes. Paste the share link of a public calendar and visitors can open your full timetable from the page. You keep changing the times where you change them now.',
      },
      {
        question: 'How do I sell a training plan from my bio link?',
        answer:
          'Give the plan the top spot, say who it’s for and how many weeks it runs, and link the button to where people buy it. A few words from someone who finished it help more than a longer description.',
      },
      {
        question: 'Do I need a page for each class I teach?',
        answer:
          'Most teachers don’t. One page with a clear timetable is easier to keep right. A second page makes sense when the audience is different, such as a retreat or a course for other teachers.',
      },
    ],
  },
  music: {
    heading: 'Musician and DJ link in bio templates',
    suits:
      'They suit a solo artist with a new single, a band on tour, a DJ who wants bookings or a producer who sells sample packs. Each one is a full page you can start from, with the sections already in a sensible order.',
    advice: [
      {
        title: 'Lead with the newest release',
        text: 'Put the song, the video or the pre-save link right under your name. Someone who just heard fifteen seconds of it wants the whole thing, not your biography.',
        sections: ['featured-link', 'youtube-video'],
      },
      {
        title: 'Let people listen where they already do',
        text: 'Add a player for the service most of your listeners use, and links to the others beside it. A visitor can press play without leaving your page.',
        sections: ['spotify-embed', 'soundcloud-embed', 'social-icons'],
      },
      {
        title: 'Keep the next show easy to find',
        text: 'Put the date and the town in the title of the ticket link, so people see at a glance whether they can come. Take it down the morning after.',
        sections: ['ticket-embed', 'calendar-embed'],
      },
      {
        title: 'Give bookers what they need',
        text: 'A promoter wants a few lines about you, some pictures, a set to listen to and an address to write to. Put those together, and keep them apart from what fans come for.',
        sections: ['media-kit', 'contact-form'],
      },
      {
        title: 'Grow a list you own',
        text: 'An email list still works when an app changes its rules. Say what people get for joining, such as early tickets or a demo.',
        sections: ['newsletter-band'],
      },
    ],
    best: [
      {
        slug: 'velvet-static',
        why: 'The newest video first, with links, pictures and a release under it. A good start for a band or a solo artist.',
      },
      {
        slug: 'dj-monsoon',
        why: 'One featured mix, then every place to listen or book. The one for DJs who play and post a lot.',
      },
      {
        slug: 'the-paper-lanterns',
        why: 'A fan club with its perks listed up front, and answers for people who aren’t sure yet.',
      },
    ],
    guide: {
      path: '/blog/explainers/short-links-for-instagram',
      title: 'See which post sent people to your new release',
    },
    faqs: [
      {
        question: 'What should a musician put in their link in bio?',
        answer:
          'The newest release at the top, a player or links to where people listen, the next show, and a way to join your list. Merch can follow. Change the top spot each time you put something out.',
      },
      {
        question: 'Can visitors play a song on the page?',
        answer:
          'Yes. Paste a link to a song, album or playlist and the player is added for you. It shows its cover first and loads when someone presses play, so the page still opens quickly.',
      },
      {
        question: 'What does a DJ need to get booked from one link?',
        answer:
          'A recent set to listen to, two or three pictures, the kind of events you play, and a form or an address to write to. Say how soon you answer. Bookers often write to several DJs at once.',
      },
      {
        question: 'How do I sell tickets from my bio link?',
        answer:
          'Paste the link to your ticket page. On your live page it shows as a link that opens the ticket seller’s own site, so sales and refunds stay where you already handle them.',
      },
      {
        question: 'Should a band and its members share one page?',
        answer:
          'One page for the band is simpler for fans. Members can link to it from their own profiles. If someone also has a solo project, that project deserves a page of its own.',
      },
    ],
  },
  art: {
    heading: 'Photographer and artist link in bio templates',
    suits:
      'They suit a wedding or portrait photographer, an illustrator who takes commissions, a painter who sells prints, a tattoo artist or a potter with a small shop. The quiet themes keep attention on the pictures.',
    advice: [
      {
        title: 'Show six pictures, not sixty',
        text: 'Choose the work you’d like to be hired for again, in the same shape and in an order that makes sense. A smaller set that you’re proud of says more than everything you’ve made.',
        sections: ['image-grid', 'tile-gallery'],
      },
      {
        title: 'Say what you do and where',
        text: '“Wedding photographer in Lisbon” answers the first question a client has. Put it under your name, then two or three lines about how you work.',
        sections: ['creator-header', 'text-block'],
      },
      {
        title: 'Say whether you’re taking work',
        text: 'If commissions are open, say so near the top. If they’re closed, say when they open again, and offer a list people can join.',
        sections: ['newsletter-band', 'form-section'],
      },
      {
        title: 'Give prints their own place',
        text: 'Someone who loves a picture should find out in one tap whether they can buy it. Link to your shop with a photo of the print on a wall, so its size is clear.',
        sections: ['link-card', 'collection'],
      },
      {
        title: 'Make a brief easy to send',
        text: 'Ask for the date, the place, the budget and a line about the idea. You’ll answer faster, and people take a clear form seriously.',
        sections: ['form-section', 'booking-card'],
      },
    ],
    best: [
      {
        slug: 'ochre-and-ink',
        why: 'A grid of work straight after the name, then a short text and one next step. The classic portfolio.',
      },
      {
        slug: 'lens-of-lagos',
        why: 'A portrait session with its length and price, and reviews next to it. The one for photographers who book shoots.',
      },
      {
        slug: 'studio-hana',
        why: 'One print collection at the top, buyers’ words under it. Start here if you sell your work.',
      },
    ],
    guide: {
      path: '/blog/guides/digital-product-ideas',
      title: 'Ideas for presets, brushes and other files you can sell',
    },
    faqs: [
      {
        question: 'What should a photographer put in their link in bio?',
        answer:
          'A small set of your best pictures, what you shoot and where, a price to start from, and a way to ask for a date. Your social accounts can sit at the bottom: visitors came from one of them.',
      },
      {
        question: 'Is one page enough for a portfolio?',
        answer:
          'For most people, yes. A client decides from the first few pictures. If you do two quite different kinds of work, such as weddings and food, give each one its own page.',
      },
      {
        question: 'Can I take commissions through the page?',
        answer:
          'You can take the request. Add a Form with your questions, and the answers arrive on your page’s Answers tab and by email. Agree the price and the terms with the client before you start.',
      },
      {
        question: 'How big should my pictures be?',
        answer:
          'At least 1200 pixels across for a wide picture, so it stays sharp on a computer. Write a short description for each one, saying what it shows. It helps people who can’t see the picture, and search engines too.',
      },
      {
        question: 'Can I sell prints or presets from the page?',
        answer:
          'Yes. Link a print to the shop where you sell it. Presets, brushes and other files are downloads, which a Levuche page can sell itself. The pricing page says what each sale costs you.',
      },
    ],
  },
  beauty: {
    heading: 'Makeup artist and stylist link in bio templates',
    suits:
      'They suit a makeup artist who books weddings, a nail artist or hairdresser with regular clients, a stylist, or a creator who shares the products they love. Start from one, then add your own looks and prices.',
    advice: [
      {
        title: 'Put your prices where people can see them',
        text: '“How much?” is the message you get most. Show each service with its price and how long it takes, and the people who write to you will already know they want it.',
        sections: ['booking-card', 'collection'],
      },
      {
        title: 'Show real results',
        text: 'A before and after of the same person in the same light is more convincing than any words. Ask your client first, and leave the picture as it is.',
        sections: ['before-after', 'image-grid'],
      },
      {
        title: 'Make booking one tap',
        text: 'Link to the booking tool you use, or open a chat with the first line written. Say how much notice you need, above all in wedding season.',
        sections: ['booking-embed', 'message-card'],
      },
      {
        title: 'Keep your favourites in one list',
        text: 'If people ask what you use, group the products by what they’re for. Mark a link when you earn from it, so nobody has to wonder.',
        sections: ['link-list', 'link-card'],
      },
      {
        title: 'Tell people how to get to you',
        text: 'If clients come to you, add a map with your hours, and a line about parking or which bell to ring.',
        sections: ['map-card', 'faq-list'],
      },
    ],
    best: [
      {
        slug: 'nail-theory',
        why: 'What an appointment is, how long it takes and what it costs, with reviews beside it. For anyone who works by appointment.',
      },
      {
        slug: 'curl-club',
        why: 'A lookbook first, then a few lines about you and one next step. Good when your pictures do the selling.',
      },
      {
        slug: 'glow-by-zara',
        why: 'One product or guide at the top, with buyers’ words and answers under it. For creators with something to sell.',
      },
    ],
    guide: {
      path: '/blog/guides/stop-answering-how-much-in-your-dms',
      title: 'How to show your prices and stop answering “how much?”',
    },
    faqs: [
      {
        question: 'What should a makeup artist put in their link in bio?',
        answer:
          'Your best looks, your services with prices, how to book, and where you work. If you travel to clients, say how far. Reviews from two or three brides or regulars finish it off.',
      },
      {
        question: 'Should I show my prices?',
        answer:
          'In most cases, yes. A price to start from is enough when the work varies. It saves you both a round of messages, and people who can’t afford it won’t feel they wasted your time.',
      },
      {
        question: 'Can clients book an appointment from the page?',
        answer:
          'They can open your booking page or a chat with you in one tap. The booking itself, and any deposit, stays in the tool you already use.',
      },
      {
        question: 'How do I share affiliate links in a fair way?',
        answer:
          'Say it next to the link. A Levuche link can carry a small “Affiliate” or “Ad” label, so people know before they tap. Many countries ask you to do this.',
      },
      {
        question: 'Can a salon with several stylists share one page?',
        answer:
          'Yes. Give each stylist a card with their name, what they do and their own booking link. You can also invite people to your team, so they can edit the page with you.',
      },
    ],
  },
  coaching: {
    heading: 'Coach and tutor link in bio templates',
    suits:
      'They suit a career or life coach, a language or maths tutor, a consultant, or a teacher with a course to fill. The themes are calm and clear, with reviews close to the top, because trust comes first in this kind of work.',
    advice: [
      {
        title: 'Name the problem you help with',
        text: '“I help new managers run their first team” is easier to say yes to than “Leadership coach”. Use the words your clients use.',
        sections: ['creator-header', 'text-block'],
      },
      {
        title: 'Offer one first step',
        text: 'A free call or a short guide lets people find out whether you’re right for them. Say what happens in it, so nobody worries about a sales pitch.',
        sections: ['booking-card', 'featured-link'],
      },
      {
        title: 'Show what changed for others',
        text: 'Choose reviews that say what was different afterwards, not only that you’re nice to work with. Use real words from real clients, with their permission.',
        sections: ['testimonials'],
      },
      {
        title: 'Lay out the course or package',
        text: 'How many weeks, how much time each week, what they’ll be able to do at the end and when the next group starts. A few plain lines beat a long sales page.',
        sections: ['timeline', 'membership-card'],
      },
      {
        title: 'Answer the doubts before they ask',
        text: 'What if I miss a session? Is it recorded? Can I get my money back? Honest answers here save calls that go nowhere.',
        sections: ['faq-list'],
      },
    ],
    best: [
      {
        slug: 'career-compass',
        why: 'A first call with its length and price, reviews and a message button. The simplest page for one-to-one coaching.',
      },
      {
        slug: 'spanish-with-sol',
        why: 'One course at the top, learners’ words under it, then the usual questions. For tutors with something to sell.',
      },
      {
        slug: 'maths-made-kind',
        why: 'A monthly group with everything it includes. Good for a cohort or a study club.',
      },
    ],
    guide: {
      path: '/blog/guides/sales-page-checklist',
      title: 'What a page needs before you share it: a checklist',
    },
    faqs: [
      {
        question: 'What should a coach put in their link in bio?',
        answer:
          'Who you help, one way to start, what clients say, and answers to the questions you hear on every first call. Keep the list of everything you’ve studied short, and put it near the end.',
      },
      {
        question: 'Can people book a call from the page?',
        answer:
          'Yes, in one tap. Paste the link to your booking page and it shows on your page as a button. Your calendar and reminders stay in the tool you use now.',
      },
      {
        question: 'How do I fill a course from my bio link?',
        answer:
          'Put the course at the top with its start date, and collect names while it’s closed. A free lesson or guide gives people who aren’t ready yet a reason to stay in touch.',
      },
      {
        question: 'Do I need a full website as a tutor or coach?',
        answer:
          'Often not at the start. One page that says who you help, what it costs and how to begin covers most of what people look for. Add more pages when you have more to say.',
      },
      {
        question: 'Can I use my own web address?',
        answer:
          'Yes. Your own domain is an optional extra: your page opens there, so your card and your emails show your own name. The docs explain how to connect one.',
      },
    ],
  },
  digital: {
    heading: 'Digital product link in bio templates',
    suits:
      'They suit anyone who sells files: AI prompt packs, spreadsheet and planner templates, photo presets, fonts, icons, eBooks or study notes. The Shop front ones treat your bio link as a small shop, with one main offer first and a few more under it.',
    advice: [
      {
        title: 'Put one product in the window',
        text: 'Ten products in a row make people choose nothing. Lead with the one that suits most visitors, and list the others further down.',
        sections: ['featured-link', 'collection'],
      },
      {
        title: 'Show what’s inside',
        text: 'Pictures of real pages, a short clip of the template in use, or two sample prompts. People buy a file sooner when they’ve seen a piece of it.',
        sections: ['image-carousel', 'youtube-video'],
      },
      {
        title: 'Say exactly what they get',
        text: 'How many files, which format, what they need to open them, and whether updates are included. Clear lines here mean fewer refund requests.',
        sections: ['text-block', 'faq-list'],
      },
      {
        title: 'Give a small piece away',
        text: 'A free sample shows the quality and gives you a way to stay in touch. Make it useful by itself, not a teaser.',
        sections: ['newsletter-band', 'link-card'],
      },
      {
        title: 'Add proof, and only real proof',
        text: 'Two short lines from buyers are enough. If you have none yet, leave the section out and ask your first customers for one.',
        sections: ['testimonials'],
      },
    ],
    best: [
      {
        slug: 'prompt-smith',
        why: 'One pack at the top, buyers’ words, then questions and answers. The one to copy for a first product.',
      },
      {
        slug: 'reel-recipes',
        why: 'The newest pack on top and a short list of everything else. Good once you have several things to sell.',
      },
      {
        slug: 'notion-nest',
        why: 'A pass that opens the whole library, with what’s included. For creators who add new files every month.',
      },
    ],
    guide: {
      path: '/blog/guides/pre-sell-a-digital-product',
      title: 'Test an idea with one page before you build the product',
    },
    faqs: [
      {
        question: 'How do I sell digital products from my link in bio?',
        answer:
          'Make a page with the product at the top, say what’s inside and what it costs, and let people pay there. A Levuche page can sell downloads itself, and the buyer gets the file after paying. The pricing page says what each sale costs you.',
      },
      {
        question: 'What sells well as a first digital product?',
        answer:
          'Something you already made for yourself: a planner, a set of prompts, a checklist, a preset. If people keep asking how you did it, that’s your product. Start small, and price it so a stranger can say yes.',
      },
      {
        question: 'Can I sell AI prompts this way?',
        answer:
          'Yes. Put the prompts in a file people can download, show two of them with the results they give, and say which AI apps they work with. Check that you may sell what you made.',
      },
      {
        question: 'Can I offer a free download too?',
        answer:
          'Yes, and it’s a good first step for people who don’t know you yet. Keep it apart from the paid product, so it’s clear which is which.',
      },
      {
        question: 'Do I need my own online shop?',
        answer:
          'Not for a handful of files. One page covers the product, the questions and the payment. A shop starts to make sense when you have dozens of products or send things by post.',
      },
    ],
  },
  writers: {
    heading: 'Podcaster and writer link in bio templates',
    suits:
      'They suit a podcaster with a weekly episode, a newsletter writer, a novelist with a book out, or a poet who reads aloud. Book-style fonts and paper colours make long lines comfortable to read.',
    advice: [
      {
        title: 'Put the newest episode or piece on top',
        text: 'Listeners come for the one you just talked about. Change the top spot every time you publish.',
        sections: ['featured-link', 'audio-player'],
      },
      {
        title: 'Let people listen where they like',
        text: 'Some use one app, some another, and some just want to press play. Offer a player and links to the main places side by side.',
        sections: ['spotify-embed', 'social-icons'],
      },
      {
        title: 'Say what the newsletter is, and how often',
        text: '“One short essay every Sunday” gets more sign-ups than “Subscribe”. Name it on the button too.',
        sections: ['newsletter-band'],
      },
      {
        title: 'Make the book easy to buy',
        text: 'Show the cover, one line on what it’s about and links to a few shops, so readers can use the one near them.',
        sections: ['link-card', 'link-list'],
      },
      {
        title: 'Give supporters a reason',
        text: 'If fans can pay to support the work, say what it pays for and what they get: early episodes, extra pieces, or a name in the credits.',
        sections: ['membership-card', 'quote-block'],
      },
    ],
    best: [
      {
        slug: 'the-long-way-round',
        why: 'Who you are and why you write, then where to go next. The one for authors and storytellers.',
      },
      {
        slug: 'poems-for-tuesdays',
        why: 'The newest piece first and every other place to read or listen in one list. Simple to keep up to date.',
      },
      {
        slug: 'small-hours-letters',
        why: 'Built around paying supporters, with what they get and answers to their questions.',
      },
    ],
    guide: {
      path: '/blog/guides/make-money-with-a-small-audience',
      title: 'How to earn from a small audience with one page',
    },
    faqs: [
      {
        question: 'What should a podcaster put in their link in bio?',
        answer:
          'The newest episode, the apps people can follow you in, one line on what the show is about, and a way to join your list or support you. Sponsors look here too, so add an address to write to.',
      },
      {
        question: 'What about an author’s page?',
        answer:
          'Your latest book with its cover, where to buy it, the date of your next reading, and a newsletter. A short text about you helps festivals and journalists, who often copy it word for word.',
      },
      {
        question: 'Can people sign up for my newsletter on the page?',
        answer:
          'Yes. Add a Newsletter sign-up section. The addresses arrive on your page’s Answers tab and by email, and you can add them to the newsletter tool you use.',
      },
      {
        question: 'Can I play an episode on the page?',
        answer:
          'Yes. Paste a link to the episode and a player is added, or use the Audio player for a file you host yourself. Say how long it is in the line under the title.',
      },
      {
        question: 'Should each episode have its own page?',
        answer:
          'You don’t need one for every episode: your podcast host already makes those. A page of its own is worth it for a series, a book or an event that you’ll share many times.',
      },
    ],
  },
  local: {
    heading: 'Small business link in bio templates',
    suits:
      'They suit a café that wants its restaurant menu one tap away, a salon that takes booking requests, a repair shop, a florist, a bookshop or a studio. A neighbour should find your hours, your address and a way to reach you without scrolling far.',
    advice: [
      {
        title: 'Answer “are you open?” first',
        text: 'Put your hours and address near the top, on a map people can tap for directions. Change the hours before a holiday, not after the first complaint.',
        sections: ['map-card'],
      },
      {
        title: 'Make the menu or price list readable',
        text: 'Type the dishes or services on the page, with prices. A photo of a printed menu is hard to read on a phone, and screen readers and search engines can’t read it at all.',
        sections: ['text-block', 'collection'],
      },
      {
        title: 'Offer one way to book and one way to ask',
        text: 'A booking button for people who know what they want, and a message button for those with a question. More choices than that slow everyone down.',
        sections: ['booking-card', 'message-card'],
      },
      {
        title: 'Show the place, not stock photos',
        text: 'Your counter, your team, the dish everyone orders. People like to know what they’ll walk into.',
        sections: ['image-grid', 'image-carousel'],
      },
      {
        title: 'Put the link on paper too',
        text: 'A QR code on the counter, the window or the receipt opens the same page. Test it with your own phone before you print fifty.',
        sections: ['qr-code'],
      },
    ],
    best: [
      {
        slug: 'corner-crumb-bakery',
        why: 'Hours, a map, a booking, pictures and a message button, in the order a customer needs them. Start here.',
      },
      {
        slug: 'mehendi-corner-salon',
        why: 'An appointment with its length and price, and reviews next to it. The one for salon booking.',
      },
      {
        slug: 'spin-city-records',
        why: 'What’s new on top, then every link in one list. Good for a shop that posts new stock often.',
      },
    ],
    guide: {
      path: '/blog/use-cases/link-in-bio-for-local-businesses',
      title: 'A café’s page, explained from top to bottom',
    },
    faqs: [
      {
        question: 'What should a small business put in its link in bio?',
        answer:
          'Opening hours, the address, what you sell with prices, and one way to book or ask. Then a few pictures of the place. That covers nearly everything people open your profile to find out.',
      },
      {
        question: 'Can I put my restaurant menu on the page?',
        answer:
          'Yes. Type it in a Text section, or link to the menu you already have online. Typed menus are easier to read on a phone, and you can change a price in a minute.',
      },
      {
        question: 'Can customers make a salon booking from the page?',
        answer:
          'They can open your booking page or send a request with the service and the day they’d like. If you don’t use a booking tool, a Form does the job: the answers come to you by email.',
      },
      {
        question: 'Do I still need a website?',
        answer:
          'Many small shops don’t. One page with hours, a map, prices and a way to get in touch does what most customers need. If you want your own domain on it, that’s an optional extra.',
      },
      {
        question: 'Can my staff update the page?',
        answer:
          'Yes. Invite them to your team, and they can edit the page from their own account. Nothing changes for visitors until someone presses Publish.',
      },
    ],
  },
  travel: {
    heading: 'Travel creator link in bio templates',
    suits:
      'They suit a travel vlogger, a local guide who runs walking tours, a blogger with itineraries to sell, or a family that shares its trips with friends. Big pictures and open colours do most of the work.',
    advice: [
      {
        title: 'Match the page to your last trip',
        text: 'If you’re posting from Lisbon, put Lisbon at the top: the video, the map, the guide. Move it down when you move on.',
        sections: ['youtube-video', 'featured-link'],
      },
      {
        title: 'Turn the questions into a guide',
        text: '“Where did you stay?” and “How many days?” are the start of an itinerary people will pay for. Say how many days it covers and when you were last there.',
        sections: ['featured-link', 'collection'],
      },
      {
        title: 'Make tours easy to join',
        text: 'Show how long the tour is, where it meets, what it costs and how many people come along. Then one button to book.',
        sections: ['booking-card', 'map-card'],
      },
      {
        title: 'Keep your gear in one list',
        text: 'The camera, the bag, the adapter. Group them, keep the list short and label the links you earn from.',
        sections: ['link-list', 'link-card'],
      },
      {
        title: 'Give brands and boards the facts',
        text: 'A tourism board wants to know who follows you, where they live and what you’ve made before. Say when your numbers are from.',
        sections: ['media-kit', 'contact-form'],
      },
    ],
    best: [
      {
        slug: 'wander-wednesday',
        why: 'The newest vlog under the name, then links and pictures. For creators whose visitors come from video.',
      },
      {
        slug: 'lisbon-locals',
        why: 'One guide or tour at the top, with travellers’ words and answers below it. Good for local guides.',
      },
      {
        slug: 'backpack-bharat',
        why: 'A grid of places first, then a little about you and one next step. For photographers on the road.',
      },
    ],
    guide: {
      path: '/blog/guides/digital-product-ideas',
      title: 'Itineraries, maps and other things you can sell from one page',
    },
    faqs: [
      {
        question: 'What should a travel creator put in their link in bio?',
        answer:
          'Your newest trip, the guide or itinerary people ask for, a short list of gear, and a way for brands to write to you. Leave old trips in a list further down, so the top always looks current.',
      },
      {
        question: 'Can I sell an itinerary from the page?',
        answer:
          'Yes. An itinerary is a file, and a Levuche page can sell downloads itself. Show one day of it as a sample, and say when you last checked the prices and opening times in it.',
      },
      {
        question: 'How do tour guides take bookings from one link?',
        answer:
          'Show the tour with its length, meeting point and price, then link the button to the booking page you use. For small groups, a message button that opens a chat is often enough.',
      },
      {
        question: 'Can I show where I am now?',
        answer:
          'You can say it in your profile line, or add a Local time section so people know when you’re awake. If you travel alone, think about sharing a place only after you’ve left it.',
      },
      {
        question: 'Can I use one of these for a family trip or a gift?',
        answer:
          'Yes. Some of the examples are pages made for one person, with a few pictures and a letter. You can keep a page out of search engines if it’s only for family.',
      },
    ],
  },
};
