/*
 * What the search box on the first screen looks through: everyone a visitor
 * can start from, in the groups it shows. The words after each are others
 * people use for the same work. Loaded when the box opens.
 */
export type Listed = { id: string; who: string; words: string };
export type Group = { id: GroupId; label: string; people: readonly Listed[] };
export type GroupId =
  | 'money'
  | 'online'
  | 'learning'
  | 'fitness'
  | 'food'
  | 'beauty'
  | 'crafts'
  | 'art'
  | 'music'
  | 'shows'
  | 'family'
  | 'travel'
  | 'local';

const list = (text: string): Listed[] =>
  text
    .trim()
    .split('\n')
    .map((line) => {
      const [id, who, words = ''] = line.trim().split('|');
      return { id, who, words };
    });

export const GROUPS: readonly Group[] = [
  {
    id: 'money',
    label: 'Money and work',
    people: list(`
budgeting|a budgeting coach|money finance debt saving personal finance
real-estate|a real estate agent|realtor property homes estate agent
rental-host|a vacation rental host|airbnb cabin vacation
side-hustle|a side hustle teacher|extra income make money online
business-coach|a business coach|consultant mentor entrepreneur
freelancer|a freelancer|contractor self-employed gig
career-coach|a career coach|job jobs hr
resume-writer|a resume writer|cv job
interview-coach|an interview coach|job hiring
tax-preparer|a tax preparer|accountant bookkeeper cpa
online-store|an online store owner|ecommerce shopify dropshipping amazon shop
handmade-seller|a handmade seller|etsy maker crafts
sales-trainer|a sales trainer|cold email closer selling
leadership-coach|a leadership coach|manager boss executive coach
    `),
  },
  {
    id: 'online',
    label: 'AI, tech and online',
    people: list(`
maker|a spreadsheet maker|excel google sheets template budget
ai-tools|an AI tools teacher|chatgpt claude artificial intelligence
prompt-maker|a prompt maker|ai chatgpt prompt engineer
automation|an automation builder|ai assistants zapier no-code
coding|a coding teacher|developer programmer programming software
data-teacher|a data teacher|analytics analyst excel sql
tech-reviewer|a tech reviewer|gadgets phones unboxing
smart-home|a smart home fan|gadgets devices
online-safety|an online safety teacher|cybersecurity security privacy scams
web-designer|a web designer|website freelancer
ux-designer|a UX designer|product designer ui app
youtube-coach|a YouTube coach|youtuber video creator channel
social-media|a social media manager|marketing marketer instagram tiktok content creator influencer
    `),
  },
  {
    id: 'learning',
    label: 'Teaching and learning',
    people: list(`
teacher|a teacher|classroom school worksheets educator
math-tutor|a math tutor|maths algebra
language|a language teacher|spanish english french translator
test-prep|a test prep tutor|sat act exam ielts
study-notes|a study notes maker|student notes college studygram
homeschool|a homeschool parent|mom parent
science|a science explainer|physics stem scientist
history|a history storyteller|historian
chess|a chess coach|game
speaking-coach|a public speaking coach|public speaker keynote
writing-coach|a writing coach|author book editor
study-coach|a study coach|student college exams
    `),
  },
  {
    id: 'fitness',
    label: 'Fitness and wellbeing',
    people: list(`
coach|a personal trainer|fitness trainer gym workout strength
gym|a gym owner|fitness studio crossfit classes membership
yoga|a yoga teacher
pilates|a Pilates teacher
running|a running coach|marathon runner
stretching|a stretching coach|mobility physio flexibility
senior-fitness|a senior fitness coach|older over 60
new-mom|a new-mom fitness coach|postpartum postnatal pregnancy
nutrition|a nutrition coach|nutritionist dietitian weight loss healthy eating
meditation|a meditation teacher|mindfulness wellness breathwork
sleep-sounds|a sleep sounds maker|white noise ambient relaxing
dance|a dance teacher|dancer choreographer
boxing|a boxing coach|mma martial arts
climbing|a climbing coach|boulder
swimming|a swim coach|swimmer
focus-coach|a planning coach for busy minds|adhd productivity planner life coach
    `),
  },
  {
    id: 'food',
    label: 'Food and drink',
    people: list(`
baker|a baker|bread sourdough baking
home-cook|a home cook|recipes food blogger foodie chef
meal-prep|a meal prep cook|recipes lunch
barbecue|a barbecue cook|bbq grill smoker
plant-based|a plant-based cook|vegan vegetarian
cake-maker|a cake maker|cakes baker decorator
pasta|a pasta maker|italian cook
tacos|a taco cook|mexican food truck
fermenting|a fermenting fan|pickles sourdough kimchi
coffee|a coffee fan|barista
private-chef|a private chef|catering caterer
candy|a candy maker|sweets chocolate
    `),
  },
  {
    id: 'beauty',
    label: 'Beauty and style',
    people: list(`
salon|a curly hair stylist|hairdresser hair curls
makeup|a makeup artist|mua beauty bridal cosmetics
nails|a nail artist|manicure nail tech
hair-stylist|a hair stylist|hairdresser salon colorist
barber|a barber|haircut
lash-brow|a lash and brow artist|eyelashes eyebrows beautician
skincare|a skincare fan|esthetician beauty facial
perfume|a perfume maker|fragrance scent
stylist|a personal stylist|fashion outfits
color-analyst|a color analyst|seasonal colors
thrift|a thrift seller|vintage reseller secondhand clothes fashion
sneakers|a sneaker fan|shoes streetwear
jewelry|a jewelry maker|rings jeweller
plus-size|a plus-size stylist|fashion curvy
henna|a henna artist|mehndi
    `),
  },
  {
    id: 'crafts',
    label: 'Home, crafts and garden',
    people: list(`
crochet|a crochet designer|amigurumi yarn
knitting|a knitting designer|yarn
sewing|a sewing teacher|quilting seamstress
embroidery|an embroidery artist|cross stitch
woodworking|a woodworker|carpenter diy furniture
home-decor|a home decorator|interior designer
organizer|a home organizer|declutter cleaning tidy
home-repair|a home repair teacher|diy handyman plumber electrician
gardener|a gardener|plants gardening
homesteader|a homesteader|farm farmer chickens
candles|a candle maker|soap
potter|a potter|ceramics pottery
cut-files|a cut-file maker|cricut svg stickers
3d-printing|a 3D printing fan|maker stl
    `),
  },
  {
    id: 'art',
    label: 'Art, photo and design',
    people: list(`
artist|a printmaker|art prints painter artist linocut
illustrator|an illustrator|artist drawing
photographer|a photographer|photos family portraits
wedding-photographer|a wedding photographer|photos videographer
presets|a photo preset maker|lightroom photo editing
brushes|a drawing brush maker|procreate artist
tattoo|a tattoo artist|tattooist
comics|a comic artist|cartoonist webtoon manga
logos|a logo designer|graphic designer brand branding
fonts|a font designer|typeface lettering
canva|a Canva template maker|graphic designer social templates
notion|a Notion template maker|productivity planner templates
game-art|a game artist|pixel game developer indie
    `),
  },
  {
    id: 'music',
    label: 'Music',
    people: list(`
music|a beat maker|producer musician samples loops
singer|a singer|musician songwriter artist vocalist
band|in a band|musician
dj|a DJ|music producer
guitar|a guitar teacher|musician lessons
piano|a piano teacher|musician sheet music
study-music|a study music maker|lofi beats
wedding-band|in a wedding band|musician
    `),
  },
  {
    id: 'shows',
    label: 'Shows, stories and fans',
    people: list(`
podcaster|a podcaster|podcast show host
true-crime|a true crime storyteller|podcast mystery
newsletter|a newsletter writer|substack blogger journalist writer
novelist|a novelist|author writer books romance fantasy
poet|a poet|poetry writer
book-reviews|a book reviewer|booktok books reader
film-reviews|a film reviewer|movies tv
scary-stories|a scary story teller|horror ghost
gamer|a gamer|gaming video games esports
streamer|a streamer|twitch gaming
comedian|a comedian|comedy stand-up funny
asmr|an ASMR creator|relaxing
sports-talk|a sports talker|football basketball sport fan
collector|a card and toy collector|pokemon trading cards toys
    `),
  },
  {
    id: 'family',
    label: 'Family, pets and parties',
    people: list(`
parenting|a parenting coach|mom dad toddler
parent-podcast|a parent who podcasts|mom dad
kids-activities|a kids’ activity maker|printables preschool
dog-trainer|a dog trainer|puppy pets
pet-groomer|a pet groomer|dogs
pet-portraits|a pet portrait artist|dog cat artist
wedding-planner|a wedding planner|events event planner
party-planner|a party planner|events birthday
    `),
  },
  {
    id: 'travel',
    label: 'Travel, outdoors and cars',
    people: list(`
travel-guides|a travel guide writer|blogger city
van-life|a van life traveler|rv camper
solo-travel|a solo traveler|backpacker
family-travel|a family traveler|kids trips
remote-worker|a remote worker abroad|digital nomad
tour-guide|a tour guide|tours
hiker|a hiker|hiking trails outdoors
camper|a camper|camping outdoors
scuba|a scuba diver|diving ocean
wildlife|a wildlife photographer|nature birds photographer
car-reviews|a car reviewer|cars auto
detailer|a car detailer|car wash cars
golf|a golf coach
soccer|a soccer coach|football coach
fishing|a fishing guide|angler boat
    `),
  },
  {
    id: 'local',
    label: 'Shops and local services',
    people: list(`
cafe|a café owner|coffee shop
bakery|a bakery owner|bread cakes
florist|a florist|flowers
bookstore|a bookstore owner|books
restaurant|a restaurant owner|food
bike-repair|a bike repairer|bicycle mechanic
phone-repair|a phone repairer|electronics computer
tailor|a tailor|alterations clothes
house-cleaner|a house cleaner|cleaning maid
    `),
  },
];
