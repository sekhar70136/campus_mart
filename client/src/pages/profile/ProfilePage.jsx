import Activity from './Activity';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { Link, useSearchParams } from 'react-router-dom';
import Avatar from '../../components/Avatar.jsx';
import Button from '../../components/Button.jsx';
import { Star, Mail, Phone, BookOpen, School, Calendar, ShieldCheck, Edit3 } from 'lucide-react';
import reviewService from '../../services/reviewService.js';
import Loader from '../../components/Loader.jsx';

const ProfilePage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'info';

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    if (user && activeTab === 'reviews') {
      const fetchReviews = async () => {
        setReviewsLoading(true);
        try {
          const response = await reviewService.getSellerReviews(user._id);
          if (response.success) {
            setReviews(response.reviews);
          }
        } catch (err) {
          console.error('[Profile] Failed to fetch reviews:', err.message);
        } finally {
          setReviewsLoading(false);
        }
      };
      fetchReviews();
    }
  }, [user, activeTab]);

  if (!user) return <Loader text="Loading Profile..." />;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
      {/* Cover Header Hero banner */}
      <div className="h-32 bg-gradient-to-r from-brand-500 to-brand-600 relative" />

      {/* Profile Details header */}
      <div className="px-6 pb-6 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-16 sm:space-x-4 mb-6">
          <Avatar
            src={user.profilePicture}
            name={user.fullName}
            size="xl"
            className="border-4 border-white shadow-md relative z-10"
          />
          <div className="mt-4 sm:mt-0 flex-grow text-left">
            <h2 className="text-xl font-extrabold text-slate-800 flex items-center space-x-2">
              <span>{user.fullName}</span>
              <ShieldCheck className="w-5 h-5 text-accent-blue" />
            </h2>
            <div className="flex items-center space-x-2.5 mt-1 text-sm text-slate-500">
              <span className="font-semibold">{user.college}</span>
              <span>•</span>
              <span>{user.branch}</span>
            </div>
          </div>
          <Link to="/profile/edit" className="mt-4 sm:mt-0">
            <Button variant="secondary" size="sm" className="flex items-center space-x-1.5 border-slate-300">
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </Button>
          </Link>
        </div>

        {/* Tab Headers */}
        <div className="flex overflow-x-auto whitespace-nowrap border-b border-slate-200 mb-6">
          <Link
            to="/profile/me?tab=info"
            className={`px-4 py-2.5 text-sm font-bold border-b-2 -mb-px transition ${
              activeTab === 'info'
                ? 'border-brand-500 text-brand-500 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Profile
          </Link>
          <Link
            to="/profile/me?tab=reviews"
            className={`px-4 py-2.5 text-sm font-bold border-b-2 -mb-px transition ${
              activeTab === 'reviews'
                ? 'border-brand-500 text-brand-500 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Reviews ({user.totalReviews || 0})
          </Link>
          {['listings', 'notifications'].map(tab => (
            <Link key={tab} to={'/profile/me?tab=' + tab}
              className={'px-4 py-2.5 text-sm font-bold ' + (activeTab === tab ? 'border-b-2 border-brand-500' : 'text-slate-500')}>
              {tab === 'listings' ? 'My listings' : 'Notifications'}
            </Link>
          ))}
        </div>

        {['listings', 'notifications'].includes(activeTab) && <Activity key={activeTab} tab={activeTab} />}
        {/* Tab content body */}
        {activeTab === 'info' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2 uppercase tracking-wider text-slate-400">
                Academic Affiliation
              </h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-slate-700">
                  <School className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400 font-bold">College</p>
                    <p className="text-sm font-semibold">{user.college}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-slate-700">
                  <BookOpen className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400 font-bold">Branch / Department</p>
                    <p className="text-sm font-semibold">{user.branch}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-slate-700">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400 font-bold">Academic Year / Roll</p>
                    <p className="text-sm font-semibold">
                      {user.year} ({user.rollNumber})
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2 uppercase tracking-wider text-slate-400">
                Contact Details
              </h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-slate-700">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400 font-bold">Email Address</p>
                    <p className="text-sm font-semibold">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-slate-700">
                  <Phone className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400 font-bold">Mobile Number</p>
                    <p className="text-sm font-semibold">{user.mobileNumber}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center space-x-4 bg-slate-50 border border-slate-200 rounded-lg p-4 max-w-sm">
              <div className="text-center border-r border-slate-200 pr-4">
                <p className="text-3xl font-extrabold text-slate-800">{user.averageRating || '0.0'}</p>
                <div className="flex text-amber-400 justify-center mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(user.averageRating || 0) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Ratings Stats</p>
                <p className="text-sm font-bold text-slate-600 mt-1">
                  {user.totalReviews || 0} reviews received as seller
                </p>
              </div>
            </div>

            {reviewsLoading ? (
              <Loader text="Loading reviews..." />
            ) : reviews.length === 0 ? (
              <p className="text-sm text-slate-500 italic py-4">No reviews received yet.</p>
            ) : (
              <div className="space-y-4 pt-2 max-w-xl">
                {reviews.map((rev) => (
                  <div key={rev._id} className="border border-slate-200 bg-white rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2.5">
                        <Avatar src={rev.buyer?.profilePicture} name={rev.buyer?.fullName} size="sm" />
                        <div>
                          <p className="text-sm font-bold text-slate-700">{rev.buyer?.fullName}</p>
                          <p className="text-[10px] text-slate-400">
                            Reviewed for: {rev.product?.title || 'Removed listing'}
                          </p>
                        </div>
                      </div>
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {rev.comment && <p className="text-sm text-slate-600 pl-10">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
