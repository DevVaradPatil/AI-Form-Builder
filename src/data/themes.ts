export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    tertiary: string;
    accent: string;
    background: string;
    surface: string;
    text: {
      primary: string;
      secondary: string;
      muted: string;
    };
    border: {
      default: string;
      focus: string;
      error: string;
    };
    button: {
      primary: {
        bg: string;
        hover: string;
        text: string;
      };
      secondary: {
        bg: string;
        hover: string;
        text: string;
        border: string;
      };
    };
    input: {
      bg: string;
      border: string;
      text?: string;
      focus: {
        border: string;
        ring: string;
      };
      placeholder: string;
    };
    rating: {
      active: string;
      inactive: string;
    };
    checkbox: {
      checked: string;
      unchecked: string;
    };
  };
}

export const themePresets: ThemePreset[] = [
  {
    id: "default",
    name: "Default",
    description: "Clean and minimal design",
    colors: {
      primary: "bg-blue-600",
      secondary: "bg-gray-100",
      tertiary: "text-blue-500",
      accent: "bg-blue-50",
      background: "bg-blue-50/30",
      surface: "bg-white",
      text: {
        primary: "text-gray-900",
        secondary: "text-gray-700",
        muted: "text-gray-500",
      },
      border: {
        default: "border-gray-300",
        focus: "border-blue-500",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-blue-600",
          hover: "hover:bg-blue-700",
          text: "text-white",
        },
        secondary: {
          bg: "bg-white",
          hover: "hover:bg-gray-50",
          text: "text-gray-700",
          border: "border-gray-300",
        },
      },
      input: {
        bg: "bg-blue-50/40",
        border: "border-blue-200",
        text: "text-gray-900",
        focus: {
          border: "focus:border-blue-500",
          ring: "focus:ring-blue-500",
        },
        placeholder: "placeholder-gray-400",
      },
      rating: {
        active: "text-yellow-400",
        inactive: "text-gray-300",
      },
      checkbox: {
        checked: "text-blue-600",
        unchecked: "text-gray-300",
      },
    },
  },
  {
    id: "ocean",
    name: "Ocean",
    description: "Deep blue and teal tones",
    colors: {
      primary: "bg-cyan-600",
      secondary: "bg-cyan-100",
      tertiary: "text-cyan-600",
      accent: "bg-cyan-50",
      background: "bg-slate-100",
      surface: "bg-white",
      text: {
        primary: "text-slate-900",
        secondary: "text-slate-700",
        muted: "text-slate-500",
      },
      border: {
        default: "border-slate-300",
        focus: "border-cyan-500",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-cyan-600",
          hover: "hover:bg-cyan-700",
          text: "text-white",
        },
        secondary: {
          bg: "bg-white",
          hover: "hover:bg-cyan-50",
          text: "text-cyan-700",
          border: "border-cyan-300",
        },
      },
      input: {
        bg: "bg-cyan-50/50",
        border: "border-cyan-200",
        text: "text-slate-900",
        focus: {
          border: "focus:border-cyan-500",
          ring: "focus:ring-cyan-500",
        },
        placeholder: "placeholder-slate-400",
      },
      rating: {
        active: "text-amber-400",
        inactive: "text-slate-300",
      },
      checkbox: {
        checked: "text-cyan-600",
        unchecked: "text-slate-300",
      },
    },
  },
  {
    id: "forest",
    name: "Forest",
    description: "Natural green and earthy tones",
    colors: {
      primary: "bg-emerald-600",
      secondary: "bg-emerald-100",
      tertiary: "text-emerald-600",
      accent: "bg-emerald-50",
      background: "bg-stone-100",
      surface: "bg-white",
      text: {
        primary: "text-stone-900",
        secondary: "text-stone-700",
        muted: "text-stone-500",
      },
      border: {
        default: "border-stone-300",
        focus: "border-emerald-500",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-emerald-600",
          hover: "hover:bg-emerald-700",
          text: "text-white",
        },
        secondary: {
          bg: "bg-white",
          hover: "hover:bg-emerald-50",
          text: "text-emerald-700",
          border: "border-emerald-300",
        },
      },
      input: {
        bg: "bg-emerald-50/60",
        border: "border-emerald-200",
        text: "text-stone-900",
        focus: {
          border: "focus:border-emerald-500",
          ring: "focus:ring-emerald-500",
        },
        placeholder: "placeholder-stone-400",
      },
      rating: {
        active: "text-yellow-500",
        inactive: "text-stone-300",
      },
      checkbox: {
        checked: "text-emerald-600",
        unchecked: "text-stone-300",
      },
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    description: "Warm orange and red gradients",
    colors: {
      primary: "bg-orange-600",
      secondary: "bg-orange-100",
      tertiary: "text-orange-600",
      accent: "bg-orange-50",
      background: "bg-amber-100",
      surface: "bg-white",
      text: {
        primary: "text-stone-900",
        secondary: "text-stone-700",
        muted: "text-stone-500",
      },
      border: {
        default: "border-stone-300",
        focus: "border-orange-500",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-orange-600",
          hover: "hover:bg-orange-700",
          text: "text-white",
        },
        secondary: {
          bg: "bg-white",
          hover: "hover:bg-orange-50",
          text: "text-orange-700",
          border: "border-orange-300",
        },
      },
      input: {
        bg: "bg-orange-50/70",
        border: "border-orange-200",
        text: "text-stone-900",
        focus: {
          border: "focus:border-orange-500",
          ring: "focus:ring-orange-500",
        },
        placeholder: "placeholder-stone-400",
      },
      rating: {
        active: "text-orange-400",
        inactive: "text-stone-300",
      },
      checkbox: {
        checked: "text-orange-600",
        unchecked: "text-stone-300",
      },
    },
  },
  {
    id: "purple",
    name: "Purple",
    description: "Modern purple and violet theme",
    colors: {
      primary: "bg-purple-600",
      secondary: "bg-purple-100",
      tertiary: "text-purple-600",
      accent: "bg-purple-50",
      background: "bg-violet-100",
      surface: "bg-white",
      text: {
        primary: "text-gray-900",
        secondary: "text-gray-700",
        muted: "text-gray-500",
      },
      border: {
        default: "border-gray-300",
        focus: "border-purple-500",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-purple-600",
          hover: "hover:bg-purple-700",
          text: "text-white",
        },
        secondary: {
          bg: "bg-white",
          hover: "hover:bg-purple-50",
          text: "text-purple-700",
          border: "border-purple-300",
        },
      },
      input: {
        bg: "bg-purple-50/80",
        border: "border-purple-200",
        text: "text-gray-900",
        focus: {
          border: "focus:border-purple-500",
          ring: "focus:ring-purple-500",
        },
        placeholder: "placeholder-gray-400",
      },
      rating: {
        active: "text-yellow-400",
        inactive: "text-gray-300",
      },
      checkbox: {
        checked: "text-purple-600",
        unchecked: "text-gray-300",
      },
    },
  },
  {
    id: "rose",
    name: "Rose",
    description: "Elegant pink and rose gold theme",
    colors: {
      primary: "bg-rose-600",
      secondary: "bg-rose-100",
      tertiary: "text-rose-600",
      accent: "bg-rose-50",
      background: "bg-pink-100",
      surface: "bg-white",
      text: {
        primary: "text-gray-900",
        secondary: "text-gray-700",
        muted: "text-gray-500",
      },
      border: {
        default: "border-gray-300",
        focus: "border-rose-500",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-rose-600",
          hover: "hover:bg-rose-700",
          text: "text-white",
        },
        secondary: {
          bg: "bg-white",
          hover: "hover:bg-rose-50",
          text: "text-rose-700",
          border: "border-rose-300",
        },
      },
      input: {
        bg: "bg-rose-50/60",
        border: "border-rose-200",
        text: "text-gray-900",
        focus: {
          border: "focus:border-rose-500",
          ring: "focus:ring-rose-500",
        },
        placeholder: "placeholder-gray-400",
      },
      rating: {
        active: "text-pink-400",
        inactive: "text-gray-300",
      },
      checkbox: {
        checked: "text-rose-600",
        unchecked: "text-gray-300",
      },
    },
  },
  {
    id: "dark",
    name: "Dark",
    description: "Dark mode with blue accents",
    colors: {
      primary: "bg-blue-600",
      secondary: "bg-gray-700",
      tertiary: "text-blue-600",
      accent: "bg-gray-800",
      background: "bg-gray-900",
      surface: "bg-gray-700",
      text: {
        primary: "text-white",
        secondary: "text-gray-200",
        muted: "text-gray-400",
      },
      border: {
        default: "border-gray-600",
        focus: "border-blue-500",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-blue-600",
          hover: "hover:bg-blue-700",
          text: "text-white",
        },
        secondary: {
          bg: "bg-gray-700",
          hover: "hover:bg-gray-600",
          text: "text-gray-200",
          border: "border-gray-600",
        },
      },
      input: {
        bg: "bg-gray-800",
        border: "border-gray-500",
        text: "text-white",
        focus: {
          border: "focus:border-blue-500",
          ring: "focus:ring-blue-500",
        },
        placeholder: "placeholder-gray-400",
      },
      rating: {
        active: "text-yellow-400",
        inactive: "text-gray-600",
      },
      checkbox: {
        checked: "text-blue-500",
        unchecked: "text-gray-600",
      },
    },
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Ultra clean black and white",
    colors: {
      primary: "bg-black",
      secondary: "bg-gray-100",
      tertiary: "text-black",
      accent: "bg-gray-50",
      background: "bg-white",
      surface: "bg-gray-50",
      text: {
        primary: "text-black",
        secondary: "text-gray-800",
        muted: "text-gray-500",
      },
      border: {
        default: "border-gray-200",
        focus: "border-black",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-black",
          hover: "hover:bg-gray-800",
          text: "text-white",
        },
        secondary: {
          bg: "bg-white",
          hover: "hover:bg-gray-50",
          text: "text-black",
          border: "border-gray-200",
        },
      },
      input: {
        bg: "bg-white",
        border: "border-gray-200",
        text: "text-black",
        focus: {
          border: "focus:border-black",
          ring: "focus:ring-gray-500",
        },
        placeholder: "placeholder-gray-400",
      },
      rating: {
        active: "text-black",
        inactive: "text-gray-300",
      },
      checkbox: {
        checked: "text-black",
        unchecked: "text-gray-300",
      },
    },
  },
  {
    id: "midnight",
    name: "Midnight",
    description: "Dark indigo with neon highlights",
    colors: {
      primary: "bg-indigo-500",
      secondary: "bg-purple-900",
      tertiary: "text-indigo-500",
      accent: "bg-cyan-400/30",
      background: "bg-slate-950",
      surface: "bg-slate-800",
      text: {
        primary: "text-cyan-100",
        secondary: "text-purple-200",
        muted: "text-slate-400",
      },
      border: {
        default: "border-slate-600",
        focus: "border-cyan-400",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-indigo-500",
          hover: "hover:bg-indigo-600",
          text: "text-white",
        },
        secondary: {
          bg: "bg-slate-800",
          hover: "hover:bg-slate-700",
          text: "text-cyan-300",
          border: "border-slate-600",
        },
      },
      input: {
        bg: "bg-slate-900/70",
        border: "border-slate-600",
        text: "text-cyan-100",
        focus: {
          border: "focus:border-cyan-400",
          ring: "focus:ring-cyan-400",
        },
        placeholder: "placeholder-slate-400",
      },
      rating: {
        active: "text-cyan-400",
        inactive: "text-slate-600",
      },
      checkbox: {
        checked: "text-indigo-400",
        unchecked: "text-slate-600",
      },
    },
  },
  {
    id: "pastel",
    name: "Pastel",
    description: "Soft pastel tones for a gentle look",
    colors: {
      primary: "bg-teal-400",
      secondary: "bg-lavender-200",
      tertiary: "text-teal-400",
      accent: "bg-yellow-100",
      background: "bg-sky-50/50",
      surface: "bg-white",
      text: {
        primary: "text-gray-900",
        secondary: "text-gray-700",
        muted: "text-gray-500",
      },
      border: {
        default: "border-gray-200",
        focus: "border-teal-400",
        error: "border-red-400",
      },
      button: {
        primary: {
          bg: "bg-teal-400",
          hover: "hover:bg-teal-500",
          text: "text-white",
        },
        secondary: {
          bg: "bg-white",
          hover: "hover:bg-sky-50",
          text: "text-teal-600",
          border: "border-teal-300",
        },
      },
      input: {
        bg: "bg-sky-50/60",
        border: "border-teal-200",
        text: "text-gray-900",
        focus: {
          border: "focus:border-teal-400",
          ring: "focus:ring-teal-400",
        },
        placeholder: "placeholder-gray-400",
      },
      rating: {
        active: "text-yellow-400",
        inactive: "text-gray-300",
      },
      checkbox: {
        checked: "text-teal-500",
        unchecked: "text-gray-300",
      },
    },
  },
  {
    id: "neon",
    name: "Neon",
    description: "Electric bright colors with dark contrast",
    colors: {
      primary: "bg-lime-400",
      secondary: "bg-fuchsia-500",
      tertiary: "text-lime-400",
      accent: "bg-cyan-400",
      background: "bg-gray-950",
      surface: "bg-gray-900",
      text: {
        primary: "text-lime-300",
        secondary: "text-fuchsia-300",
        muted: "text-gray-400",
      },
      border: {
        default: "border-gray-700",
        focus: "border-lime-400",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-lime-400",
          hover: "hover:bg-lime-500",
          text: "text-black",
        },
        secondary: {
          bg: "bg-gray-900",
          hover: "hover:bg-gray-800",
          text: "text-lime-400",
          border: "border-lime-400",
        },
      },
      input: {
        bg: "bg-gray-800/80",
        border: "border-gray-600",
        text: "text-lime-300",
        focus: {
          border: "focus:border-lime-400",
          ring: "focus:ring-lime-400",
        },
        placeholder: "placeholder-gray-500",
      },
      rating: {
        active: "text-lime-400",
        inactive: "text-gray-600",
      },
      checkbox: {
        checked: "text-lime-400",
        unchecked: "text-gray-600",
      },
    },
  },
  {
    id: "earth",
    name: "Earth",
    description: "Natural earth tones with warm browns",
    colors: {
      primary: "bg-amber-700",
      secondary: "bg-orange-200",
      tertiary: "text-amber-700",
      accent: "bg-yellow-100",
      background: "bg-amber-50/60",
      surface: "bg-orange-50",
      text: {
        primary: "text-amber-900",
        secondary: "text-amber-800",
        muted: "text-amber-600",
      },
      border: {
        default: "border-amber-300",
        focus: "border-amber-600",
        error: "border-red-500",
      },
      button: {
        primary: {
          bg: "bg-amber-700",
          hover: "hover:bg-amber-800",
          text: "text-white",
        },
        secondary: {
          bg: "bg-orange-50",
          hover: "hover:bg-orange-100",
          text: "text-amber-700",
          border: "border-amber-300",
        },
      },
      input: {
        bg: "bg-yellow-50/70",
        border: "border-amber-200",
        text: "text-amber-900",
        focus: {
          border: "focus:border-amber-600",
          ring: "focus:ring-amber-600",
        },
        placeholder: "placeholder-amber-500",
      },
      rating: {
        active: "text-amber-500",
        inactive: "text-amber-300",
      },
      checkbox: {
        checked: "text-amber-700",
        unchecked: "text-amber-300",
      },
    },
  },
];

// Helper function to get theme by ID
export const getThemeById = (themeId: string): ThemePreset => {
  return themePresets.find((theme) => theme.id === themeId) || themePresets[0];
};

// Helper function to apply theme classes
export const getThemeClasses = (
  themeId: string,
  element: string,
  variant?: string
) => {
  const theme = getThemeById(themeId);

  // This helper can be extended to return specific class combinations
  // for different UI elements based on the theme
  return theme;
};
