const UserProfile = () => {
    return (
        <div className="w-full">
            {/* Banner */}
            <div className="relative">
                <img
                    src="./mclarenw1.jpeg"
                    alt="Banner"
                    className="w-full h-64 object-cover"
                />
            </div>

            {/* Profile Picture Section */}
            <div className="relative">
                <div className="absolute -top-20 left-8">
                    <div className="w-44 h-44 rounded-full border-8 border-black bg-gray-100">
                        <img
                            src="./mclarenw1.jpeg"
                            alt="Profile"
                            className="w-full h-full rounded-full object-cover"
                        />
                    </div>
                </div>
            </div>

            <div className="w-full px-8 pb-8">
                <div className="flex justify-end gap-4 py-4">
                    <button
                        onClick={() => alert("Follow clicked")}
                        className="flex h-12 w-24 items-center justify-center rounded-full border-2 border-white text-white"
                    >
                        Follow
                    </button>
                    <button
                        onClick={() => alert("Upload clicked")}
                        className="flex h-12 w-24 items-center justify-center rounded-full border-2 border-white text-white"
                    >
                        Upload
                    </button>
                </div>

                <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-start md:justify-between ">
                    <div className="min-w-0 md:w-1/2">
                        <h1 className="text-3xl font-bold">Pritamx4</h1>
                        <p className="mt-1 font-semibold text-gray-600">
                            @Pritamx4
                        </p>
                        <p className="mt-4">
                            Wandering with a camera. Drawn to wild places, soft
                            light, and the quiet moments in between.
                        </p>
                        <p className="mt-2 text-gray-600">
                            Rewari, Haryana · Travel &amp; Nature
                        </p>
                    </div>

                    <div className="flex h-20 w-full max-w-100 items-center rounded-2xl border border-white/20 bg-white/6 md:mt-16 md:w-100 md:justify-end">
                        <div className="flex h-12 flex-1 flex-col items-center justify-center border-r border-white/20">
                            <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                                6
                            </p>
                            <p className="mt-2 text-sm leading-none text-white/70">
                                Posts
                            </p>
                        </div>
                        <div className="flex h-12 flex-1 flex-col items-center justify-center border-r border-white/20">
                            <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                                1,284
                            </p>
                            <p className="mt-2 text-sm leading-none text-white/70">
                                Followers
                            </p>
                        </div>
                        <div className="flex h-12 flex-1 flex-col items-center justify-center">
                            <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                                386
                            </p>
                            <p className="mt-2 text-sm leading-none text-white/70">
                                Following
                            </p>
                        </div>
                    </div>
                </div>
                <hr className="w-full border-0 h-px bg-gray-300 dark:bg-gray-700 my-6" />
            </div>
        </div>
    );
};
export default UserProfile;
