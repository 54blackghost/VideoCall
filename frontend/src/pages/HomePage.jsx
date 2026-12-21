import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import React, { useMemo } from 'react'
import toast from 'react-hot-toast';
import { CheckCircleIcon, UserPlusIcon, UsersIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import FriendCard from '../components/FriendCard.jsx';
import UserCard from '../components/UserCard.jsx';
import NoFriendsFound from '../components/NoFriendsFound.jsx'; 
import {getErrorMessage} from '../lib/utils.js'
import { getUserFriends, getRecommendedUser, getOutgoingFriendReqs, sendFriendRequest } from '../lib/api.js';

const HomePage = () => {
  const queryClient = useQueryClient();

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

const { mutate: sendRequestMutation, isPending, variables: pendingUserId } = useMutation({
  mutationFn: sendFriendRequest,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] });
    queryClient.invalidateQueries({ queryKey: ["recommendedUsers"] });
  },
  onError: (error) => {
    toast.error(getErrorMessage(error, "Could not send the friend request."));
  },
});

const outgoingRequestsIds = useMemo(
  () => new Set(outgoingFriendsReqs.map((req) => req.recipient._id)),
  [outgoingFriendsReqs]
);

return (
  <div className="p-4 sm:p-6 lg:p-8">
    <div className="container mx-auto space-y-8">
      
      {/* YOUR FRIENDS SECTION */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Your Friends</h2>
          <Link to="/notifications" className="btn btn-outline btn-sm">
            <UsersIcon className="size-4" />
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
        <div className="mb-6">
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
                <UserCard key={user._id} user={user}>
                  <button
                    className={`btn w-full ${
                      hasRequestBeenSent ? "btn-disabled" : "btn-primary"
                    }`}
                    onClick={() => sendRequestMutation(user._id)}
                    disabled={hasRequestBeenSent || isPending}
                  >
                    {hasRequestBeenSent ? (
                      <>
                        <CheckCircleIcon className="size-4" />
                        Request Sent
                      </>
                    ) : isPending && pendingUserId === user._id ? (
                      <>
                        <span className="loading loading-spinner loading-sm" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <UserPlusIcon className="size-4" />
                        Send Friend Request
                      </>
                    )}
                  </button>
                </UserCard>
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


