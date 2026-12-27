import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import userService from '../../services/userService';
import reviewService from '../../services/reviewService';
import Avatar from '../../components/Avatar';

export default function SellerPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  useEffect(() => {
    let active = true;
    setData(null);
    Promise.all([userService.getProfile(id), reviewService.getSellerReviews(id)])
      .then(([{ profile }, { reviews }]) => {
        if (active) setData({ seller: profile.user, reviews });
      })
      .catch(() => { if (active) setData(false); });
    return () => { active = false; };
  }, [id]);

  if (data === null) return <p>Loading seller…</p>;
  if (!data) return <p>This seller profile is unavailable.</p>;
  const { seller, reviews } = data;
  return <article className="space-y-6 rounded-2xl border bg-white p-6">
    <div className="flex gap-4 items-center">
      <Avatar name={seller.fullName} src={seller.profilePicture} size="lg" />
      <div>
        <h1 className="text-2xl font-bold">{seller.fullName}</h1>
        <p>{seller.college} · {seller.branch}</p>
      </div>
    </div>
    <h2 className="font-semibold">Seller reviews {reviews.length > 0 && '· ★ ' + seller.averageRating + ' / 5'}</h2>
    {!reviews.length && <p>No reviews yet.</p>}
    {reviews.map(review => <section key={review._id} className="border-t pt-4">
      <h3 className="font-semibold">{review.product?.title || 'Removed listing'} · {review.rating}/5</h3>
      <p>{review.comment}</p>
      <small>{review.buyer?.fullName}</small>
    </section>)}
  </article>;
}
