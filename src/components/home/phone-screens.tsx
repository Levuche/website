import { Drawing } from '@/components/home/drawing';
import { themeStyle } from '@/components/home/creator-page';
import {
  addressFor,
  demoStyle,
  demoWords,
  dollars,
  saleOf,
  type Demo,
} from '@/lib/home/demo';
import { personOf } from '@/lib/home/everyone';

/*
 * What the phone shows through the evening, besides the page itself: the
 * bio with one link, the buyer's details, the card, the file and the money.
 * Sam and every price are made up, and the page says so.
 */

/** An app's profile with the page's address in the bio. */
export function BioScreen({ demo }: { demo: Demo }) {
  const person = personOf(demo.person);
  const words = demoWords(demo);
  const address = addressFor(words.name);
  const [first, second] = person.gallery;
  const { picture } = person.product;
  const posts = [
    first,
    second,
    picture,
    person.video.picture,
    first,
    second,
    picture,
    person.picture,
    first,
    picture,
    second,
    person.picture,
  ];
  return (
    <div className="soc">
      <div className="r">
        <div className="a">
          <Drawing picture={person.picture} />
        </div>
        <div>
          <b>{address.replace('.levuche.page', '').replaceAll('-', '')}</b>
          <p>{words.tagline}</p>
        </div>
      </div>
      <span className="u" data-tap="">
        {address}
      </span>
      <div className="g">
        {posts.map((post, i) => (
          <div key={i}>
            <Drawing picture={post} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function BuyerScreen({ demo, onNext }: ScreenProps) {
  const words = demoWords(demo);
  return (
    <div className="buy" style={themeStyle(demoStyle(demo).theme)}>
      <div className="pic">
        <Drawing picture={personOf(demo.person).product.picture} />
      </div>
      <p className="h">{words.title}</p>
      <span className="by">Sold by {words.name}</span>
      <div className="r">
        <span>Total</span>
        <span>{dollars(demo.price)}</span>
      </div>
      <div className="f">Sam Ellis</div>
      <div className="f">sam@example.com</div>
      <button type="button" className="b" data-tap="" onClick={onNext}>
        Continue to payment
      </button>
    </div>
  );
}

export function CardScreen({ demo, onNext }: ScreenProps) {
  return (
    <div className="pay">
      <b className="sum">{dollars(demo.price)}</b>
      <span>{demoWords(demo).title}</span>
      <i>Card number</i>
      <div className="two">
        <i>Month / year</i>
        <i>Code</i>
      </div>
      <i>Name on card</i>
      <button type="button" className="b" data-tap="" onClick={onNext}>
        Pay {dollars(demo.price)}
      </button>
      <span className="by">Payment page by Stripe</span>
    </div>
  );
}

/** The buyer's thank-you: the file, or what happens next without one. */
export function FileScreen({ demo, onNext }: ScreenProps) {
  const { next, picture } = personOf(demo.person).product;
  return (
    <div className="buy" style={themeStyle(demoStyle(demo).theme)}>
      <p className="h big">Thank you, Sam.</p>
      <span className="by">
        {next
          ? `${next} We also sent this to sam@example.com.`
          : 'It’s ready. We also sent the link to sam@example.com.'}
      </span>
      <div className="pic tall">
        <Drawing picture={picture} />
      </div>
      <b>{demoWords(demo).title}</b>
      <button type="button" className="b" data-tap="" onClick={onNext}>
        {next ? 'See your order' : 'Download'}
      </button>
    </div>
  );
}

export function MoneyScreen({ demo }: { demo: Demo }) {
  const sale = saleOf(demo.price);
  return (
    <div className="mny">
      <b>You sold {demoWords(demo).title}</b>
      <span className="y">{dollars(sale.kept)}</span>
      <span className="by">about what you get, for a US card</span>
      <dl>
        <div>
          <dt>Buyer paid</dt>
          <dd>{dollars(demo.price)}</dd>
        </div>
        <div>
          <dt>Levuche, 5%</dt>
          <dd>{dollars(sale.levuche)}</dd>
        </div>
        <div>
          <dt>Stripe’s fee, about</dt>
          <dd>{dollars(sale.stripe)}</dd>
        </div>
      </dl>
    </div>
  );
}

type ScreenProps = { demo: Demo; onNext: () => void };
