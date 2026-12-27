import { useState } from 'react';
import reviews from '../services/reviewService';
import Button from './Button';

export default function ReviewForm({ product }) {
  const [status, setStatus] = useState('');
  const [sent, setSent] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await reviews.createReview({ ...fields, productId: product._id, sellerId: product.seller._id });
      setSent(true);
    } catch (error) {
      setStatus(error.response?.data?.message || 'Unable to submit review');
    }
  }
  if (sent) return <p>Thanks for reviewing this seller.</p>;
  return <form onSubmit={submit} className="bg-white border rounded-xl p-5 space-y-3">
    <h2 className="font-bold">Bought this item? Review the seller</h2>
    <select name="rating" aria-label="Rating" className="p-2 border rounded">
      {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} / 5</option>)}
    </select>
    <textarea name="comment" aria-label="Review" placeholder="How did the exchange go?"
      className="block w-full border rounded p-3" maxLength={500} />
    <Button type="submit">Submit review</Button>
    <p role="status">{status}</p>
  </form>;
}
