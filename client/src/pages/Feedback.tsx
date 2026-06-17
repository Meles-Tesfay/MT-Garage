import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Star, Send, MessageSquare, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const Feedback = () => {
    const { token, user } = useAuth();
    const navigate = useNavigate();

    const [rating, setRating] = useState(5);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [myReviews, setMyReviews] = useState<any[]>([]);

    const fetchMyReviews = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/reviews/my`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setMyReviews(data);
            }
        } catch (error) {
            console.error("Error fetching my reviews", error);
        }
    };

    useEffect(() => {
        if (token) fetchMyReviews();
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    rating,
                    comment,
                    displayName: user?.firstName || 'Valued Customer'
                })
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || "Failed to submit");
            }

            toast.success("Thank you for your feedback!");
            setComment('');
            setRating(5);
            fetchMyReviews();
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Failed to submit feedback.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto animate-fade-in-up pb-24">
            <header className="mb-8">
                <div className="flex items-center gap-4 mb-2">
                    <button onClick={() => navigate('/dashboard')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <MessageSquare className="w-8 h-8 text-primary" />
                        Share Your Experience
                    </h1>
                </div>
                <p className="text-muted-foreground ml-14">Your feedback helps us provide the best automotive care.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Submission Form */}
                <div className="glass p-8 rounded-3xl border border-white/10 relative overflow-hidden h-fit">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2" />

                    <form onSubmit={handleSubmit} className="relative z-10 space-y-8">
                        <div className="flex flex-col items-center gap-4">
                            <label className="text-sm font-bold text-white uppercase tracking-wider">Rate Service</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoveredRating(star)}
                                        onMouseLeave={() => setHoveredRating(0)}
                                        className="transition-transform hover:scale-110 focus:outline-none"
                                    >
                                        <Star
                                            className={`w-8 h-8 transition-colors ${star <= (hoveredRating || rating)
                                                ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]'
                                                : 'text-white/20'
                                                }`}
                                        />
                                    </button>
                                ))}
                            </div>
                            <div className="text-primary font-bold text-lg">
                                {rating === 5 ? "Excellent!" : rating === 4 ? "Very Good" : rating === 3 ? "Good" : rating === 2 ? "Fair" : "Poor"}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-white uppercase tracking-wider block">Write a Review</label>
                            <textarea
                                required
                                className="w-full h-32 bg-black/20 border border-white/10 rounded-xl p-4 text-white resize-none focus:outline-none focus:border-primary/50 placeholder:text-muted-foreground/50 transition-all font-sans text-sm"
                                placeholder="Tell us about your experience..."
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-3 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                            {submitting ? 'Submitting...' : 'Post Review'}
                            {!submitting && <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                        </button>
                    </form>
                </div>

                {/* History Section */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-purple-400" />
                        Your Feedback History
                    </h2>

                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        {myReviews.map((review) => (
                            <div key={review._id} className="glass p-5 rounded-xl border border-white/10 animate-in fade-in slide-in-from-bottom-2">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex text-yellow-500">
                                        {[...Array(review.rating)].map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-300 italic leading-relaxed">"{review.comment}"</p>
                            </div>
                        ))}

                        {myReviews.length === 0 && (
                            <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl">
                                <p className="text-muted-foreground">No feedback yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Feedback;
