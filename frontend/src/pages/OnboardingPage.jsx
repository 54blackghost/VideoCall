import React, { useState } from 'react'
import useAuthUser from '../hooks/useAuthUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { completeOnboarding } from '../lib/api';
import { CameraIcon, LoaderIcon, MapPinIcon, ShipWheelIcon, ShuffleIcon } from 'lucide-react';
import { LANGUAGES } from '../constants';
import { getErrorMessage } from '../lib/utils';

const OnboardingPage = () => {
    const {authUser} = useAuthUser();
    const queryClient = useQueryClient();


    const [formState, setFormState] = useState({
      //add onboarding fields here
      fullName: authUser?.fullName || "",
      bio: authUser?.bio?.trim() || "",
      nativeLanguage: authUser?.nativeLanguage?.trim() || "",
      learningLanguage: authUser?.learningLanguage?.trim() || "",
      location: authUser?.location?.trim() || "",
      profilePic: authUser?.profilePic?.trim() || "",
    });


    const {mutate:onboardingMutation, isPending} = useMutation({
      //add onboarding mutation function here
      mutationFn: completeOnboarding,
      onSuccess: () => {
        toast.success("profile onboarded successfully");
        queryClient.invalidateQueries({ queryKey: ['authUser']});
      },

      onError: (error) => {
         toast.error(getErrorMessage(error, "Could not save your profile."));
      },
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onboardingMutation(formState);
    };


    const handleRandomAvatar = () => {
      const seed = Math.random().toString(36).slice(2);
      const randomAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${seed}`;

      setFormState({...formState, profilePic:randomAvatar});
      toast.success("Avatar changed successfully");
    };




        return (
    <div className='min-h-screen bg-base-100 flex items-center justify-center p-4'>
      <div className="card bg-base-200 w-full max-w-3xl shadow-xl">
        <div className="card-body p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-center mb-6">Complete Your Profile</h1>

              <form onSubmit={handleSubmit} className='space-y-6'>
                {/* PROFILE PIC CONTAINER*/}
                <div className='flex flex-col items-center justify-center space-y-4'>
                   {/* IMAGE PREVIEW*/}

                   <div className="size-32 rounded-full bg-base-300 overflow-hidden">
                     {formState.profilePic ? (
                      <img
                       src={formState.profilePic}
                       alt="Profile Preview" 
                       className="w-full h-full object-cover" 
                       />
                     ) :(
                          <div className="flex items-center justify-center h-full">
                            <CameraIcon className='size-12 text-base-content opacity-40'/>
                          </div>
                     )}
                   </div>

                   {/* Generate Random Avatar BTN*/}
                   <div className="flex items-center gap-2">
                     <button type='button' onClick={handleRandomAvatar} className="btn btn-accent">
                       <ShuffleIcon className='size-4 mr-2'/>
                       Generate Random Avatar
                     </button>
                   </div>
                </div>


                {/* FULL NAME*/}
                  <div className='form-control'>
                      <label className='label'>
                        <span className='label-text'>Full Name</span>
                      </label>
                      <input
                        type='text'
                        name='fullName'
                        placeholder='Your full name'
                        className='input input-bordered w-full'
                        value={formState.fullName}
                        onChange={(e) => setFormState({...formState , fullName: e.target.value})}
                        required
                      />
                  </div>

                {/* BIO*/}
                    <div className='form-control '>
                      <label className='label'>
                        <span className='label-text'>Bio</span>
                      </label><br />
                      <textarea
                        name='bio'
                        placeholder='Tell others about yourself and your language learning goals'
                        className='textarea textarea-bordered w-full h-24'
                        value={formState.bio}
                        onChange={(e) => setFormState({...formState, bio : e.target.value})}
                        required
                      ></textarea>
                    </div>
                
                {/*LANGUAGES*/}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      {/* NATIVE LANGUAGE*/}
                      <div className="form-control">
                            <label className='label'>
                              <span className='label-text'>Native Language</span>
                            </label> 
                          <select
                            name='nativeLanguage'
                            className='select select-bordered w-full'
                            value={formState.nativeLanguage}
                            onChange={(e) => setFormState({...formState, nativeLanguage : e.target.value})}
                            required
                          >
                          <option value="">Select your native language</option>
                          {LANGUAGES.map((lang)=> (
                            <option key={`native-${lang}`} value={lang.toLowerCase()}>
                              {lang}
                            </option>
                          ))}
                          </select>
                      </div>  

                      {/*LEARNING LANGUAGE*/}
                      <div className="form-control">
                            <label className='label'>
                              <span className='label-text'>Learning Language</span>
                            </label> 
                          <select
                            name='learningLanguage'
                            className='select select-bordered w-full'
                            value={formState.learningLanguage}
                            onChange={(e) => setFormState({...formState, learningLanguage: e.target.value})}
                            required
                          >
                          <option value="">Select language you're learning</option>
                          {LANGUAGES.map((lang)=> (
                            <option key={`learning-${lang}`} value={lang.toLowerCase()}>
                              {lang}
                            </option>
                          ))}
                          </select>
                      </div>
                    </div>

                {/*LOCATION*/}
                    <div className="form-control">
                          <label className='label'>
                            <span className='label-text'>Location</span>
                          </label> 
                          <div className="relative">
                            <MapPinIcon className='absolute top-1/2 transform -translate-y-1/2 left-3
                            size-5 text-base-content opacity-70'/>
                            <input
                              type='text'
                              name='location'
                              placeholder='City, Country'
                              className='input input-bordered w-full pl-10'
                              value={formState.location}
                              onChange={(e) => setFormState({...formState , location: e.target.value})}
                              required
                            />
                          </div>
                    </div>

                {/*SUBMINT BUTTON */}
                <button className="btn btn-primary w-full" disabled={isPending} type='submit'>
                   {!isPending ? (
                    <>
                     <ShipWheelIcon className='size-5 mr-2'/>
                     Complete Onboarding
                    </>
                   ):(
                    <>
                    <LoaderIcon className='animate-spin size-5 mr-2'/>
                    Onboarding....
                    </>
                   )}
                </button>

                

              </form>

        </div>
      </div> 
    </div>
  )
};

export default OnboardingPage
