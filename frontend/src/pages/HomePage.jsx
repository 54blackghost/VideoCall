import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import React, { useEffect, useState } from 'react'
import { CheckCircleIcon, MapPinIcon, UserPlusIcon, UsersIcon } from 'lucide-react';
import { Link } from 'react-router';
import FriendCard, { getLanguageFlag } from '../components/FriendCard.jsx';
import NoFriendsFound from '../components/NoFriendsFound.jsx'; 
import {capitialize} from '../lib/utils.js'
import { getUserFriends, getRecommendedUser, getOutgoingFriendReqs, sendFriendRequest } from '../lib/api.js';

const HomePage = () => {
  const queryClient = useQueryClient();
const [outgoingRequestsIds, setOutgoingRequestsIds] = useState(new Set());

const { data: friends = [], isLoading: loadingFriends } = useQuery({
  queryKey: ["friends"],
  queryFn: getUserFriends
});

const { data: recommendedUsers = [], isLoading: loadingUsers } = useQuery({
  queryKey: ["recommendedUsers"],
  queryFn: getRecommendedUser
});

const { data: outgoingFriendsReqs = [] } = useQuery({
  queryKey: ["outgoingFriendReqs"],
  queryFn: getOutgoingFriendReqs
});

const { mutate: sendRequestMutation, isPending } = useMutation({
  mutationFn: sendFriendRequest,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] });
    queryClient.invalidateQueries({ queryKey: ["recommendedUsers"] });
  },
});

useEffect(() => {
  const outgoingIds = new Set();
  if (outgoingFriendsReqs && outgoingFriendsReqs.length > 0) {
    outgoingFriendsReqs.forEach((req) => {
      outgoingIds.add(req.recipient._id);
    });
    setOutgoingRequestsIds(outgoingIds);
  }
}, [outgoingFriendsReqs]);

return (
  <div className="min-h-screen px-4 sm:px-6 lg:p-8">
    <div className="container mx-auto space-y-8">
      
      {/* YOUR FRIENDS SECTION */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Your Friends</h2>
          <Link to="/notifications" className="btn btn-outline btn-sm">
            <UsersIcon className="mr-2 size-4" />
            Friend Requests
          </Link>
        </div>

        {loadingFriends ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg" />
          </div>
        ) : friends.length === 0 ? (
          <NoFriendsFound />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {friends.map((friend) => (
              <FriendCard key={friend._id} friend={friend} />
            ))}
          </div>
        )}
      </section>

      {/* RECOMMENDED USERS SECTION */}
      <section>
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Meet New Learners
            </h2>
            <p className="opacity-70">
              Discover perfect language exchange partners based on your profile
            </p>
          </div>
        </div>

        {loadingUsers ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg" />
          </div>
        ) : recommendedUsers.length === 0 ? (
          <div className="card bg-base-200 p-6 text-center">
            <h3 className="font-semibold text-lg mb-2">
              No recommendations available
            </h3>
            <p className="text-base-content opacity-70">
              Check back later for new language partners!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedUsers.map((user) => {
              const hasRequestBeenSent = outgoingRequestsIds.has(user._id);

              return (
                <div
                  key={user._id}
                  className="card bg-base-200 hover:shadow-lg transition-all duration-300"
                >
                  <div className="card-body p-5 space-y-4">
                    {/* USER INFO */}
                    <div className="flex items-center gap-3">
                      <div className="avatar">
                        <div className="w-16 h-16 rounded-full">
                          <img src={user.profilePic} alt={user.fullName} />
                        </div>
                      </div>

                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{user.fullName}</h3>
                        {user.location && (
                          <div className="flex items-center text-xs opacity-70 mt-1">
                            <MapPinIcon className="size-3 mr-1" />
                            {user.location}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* LANGUAGE WITH FLAGS */}
                    <div className="flex flex-wrap gap-1.5">
                      <span className="badge badge-secondary text-xs">
                        {getLanguageFlag(user.nativeLanguage)}
                        Native: {capitialize(user.nativeLanguage)}
                      </span>
                      <span className="badge badge-secondary text-xs">
                        {getLanguageFlag(user.learningLanguage)}
                        Learning: {capitialize(user.learningLanguage)}
                      </span>
                    </div>

                    {/* BIO */}
                    {user.bio && (
                      <p className="text-sm opacity-70 line-clamp-2">{user.bio}</p>
                    )}

                    {/* ACTION BUTTON */}
                    <button
                      className={`btn w-full ${
                        hasRequestBeenSent ? "btn-disabled" : "btn-primary"
                      }`}
                      onClick={() => sendRequestMutation(user._id)}
                      disabled={hasRequestBeenSent || isPending}
                    >
                      {hasRequestBeenSent ? (
                        <>
                          <CheckCircleIcon className="size-4 mr-2" />
                          Request Sent
                        </>
                      ) : isPending ? (
                        <>
                          <span className="loading loading-spinner loading-sm mr-2" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <UserPlusIcon className="size-4 mr-2" />
                          Send Friend Request
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  </div>
);
}

export default HomePage;


