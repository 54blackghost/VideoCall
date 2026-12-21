import { MapPinIcon } from "lucide-react";
import LanguageFlag from "./LanguageFlag";
import { capitialize } from "../lib/utils";

const LanguageBadge = ({ label, language }) => (
  <span className="badge badge-secondary gap-1 text-xs">
    <LanguageFlag language={language} />
    {label}: {capitialize(language)}
  </span>
);

// Carte commune aux amis et aux suggestions. `children` : bouton d'action.
const UserCard = ({ user, children }) => {
  // les champs vides sont enregistrés comme " " dans MongoDB
  const location = user.location?.trim();
  const bio = user.bio?.trim();

  return (
    <div className="card h-full bg-base-200 hover:shadow-lg transition-shadow">
      <div className="card-body p-5 gap-4">
        <div className="flex items-center gap-3">
          <div className="avatar shrink-0">
            <div className="size-14 rounded-full bg-base-300">
              <img src={user.profilePic} alt={user.fullName} />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-lg truncate" title={user.fullName}>
              {user.fullName}
            </h3>
            {location && (
              <div className="flex items-center gap-1 text-xs opacity-70 mt-1">
                <MapPinIcon className="size-3 shrink-0" />
                <span className="truncate">{location}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <LanguageBadge label="Native" language={user.nativeLanguage} />
          <LanguageBadge label="Learning" language={user.learningLanguage} />
        </div>

        {bio && <p className="text-sm opacity-70 line-clamp-2 grow-0">{bio}</p>}

        {/* mt-auto : boutons alignés en bas sur une même ligne */}
        <div className="mt-auto">{children}</div>
      </div>
    </div>
  );
};

export default UserCard;
