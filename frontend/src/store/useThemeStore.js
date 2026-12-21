import {create} from 'zustand'

 const useThemeStore = create ((set) => ({
    theme: localStorage.getItem("streamifi-theme") || "coffee",
    setTheme: (theme)=> {
        localStorage.setItem("streamifi-theme", theme);
        set({theme});
    },
}));


export default useThemeStore;

