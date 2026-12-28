import { IconType } from "react-icons";
import { FaGithub, FaSpotify } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FiArrowRight, FiCheck, FiLoader, FiUser } from "react-icons/fi";

type Provider = {
  id: string;
  name: string;
  Icon: IconType;
  iconClassName?: string;
};

export const providers: Provider[] = [
  { id: "github", name: "GitHub", Icon: FaGithub },
  {
    id: "spotify",
    name: "Spotify",
    Icon: FaSpotify,
    iconClassName: "text-[#1db954]",
  },
  { id: "google", name: "Google", Icon: FcGoogle },
];

type AccountLinksProps = {
  isAuthenticated: boolean;
  userId?: number;
  primaryProvider?: string;
  linkedProviders: string[];
  /** Provider that was linked on the way to this page load, if any */
  newProvider?: string;
  /** Provider we are currently leaving the page for, if any */
  pendingProvider?: string;
  disabled: boolean;
  onSelect: (providerId: string) => void;
};

/**
 * The provider buttons, drawn as branches of the user they belong to: a dashed
 * line is a provider that could be linked, a solid one is a provider that is.
 */
export function AccountLinks({
  isAuthenticated,
  userId,
  primaryProvider,
  linkedProviders,
  newProvider,
  pendingProvider,
  disabled,
  onSelect,
}: AccountLinksProps) {
  const connectors = providers.map(({ id }) => ({
    id,
    isLinked: linkedProviders.includes(id),
    isNew: id === newProvider,
  }));
  const linkedCount = connectors.filter(({ isLinked }) => isLinked).length;

  return (
    <div className="sm:grid sm:grid-cols-[6rem_minmax(5rem,9rem)_minmax(0,1fr)]">
      <div className="flex items-center gap-4 sm:relative sm:justify-center">
        <span
          aria-hidden
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border sm:h-16 sm:w-16 ${
            isAuthenticated
              ? "border-accent text-accent"
              : "border-dashed border-unlinked text-ink-muted"
          }`}
        >
          <FiUser className="h-[18px] w-[18px] sm:h-6 sm:w-6" />
        </span>
        <p className="leading-5 sm:absolute sm:left-1/2 sm:top-[calc(50%+2.75rem)] sm:-translate-x-1/2 sm:whitespace-nowrap sm:text-center">
          <span className="block text-[15px] font-semibold">
            {!isAuthenticated
              ? "No user yet"
              : userId === undefined
              ? "Your user"
              : `User ${userId}`}
          </span>
          {isAuthenticated && (
            <span className="block text-[13px] text-ink-muted">
              {linkedCount} of {providers.length} linked
            </span>
          )}
        </p>
      </div>

      {/* Desktop: the branches fan out from the user */}
      <Connectors
        className="-ml-4 hidden w-[calc(100%+1rem)] sm:block"
        connectors={connectors}
        width={100}
        getPath={(y, height) =>
          `M0 ${height / 2} C40 ${height / 2} 45 ${y} 100 ${y}`
        }
      />

      <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] sm:contents">
        {/* Phone: the branches hang off a trunk below the user */}
        <Connectors
          className="w-full sm:hidden"
          connectors={connectors}
          width={40}
          getPath={(y) => `M20 0 V${y - 14} Q20 ${y} 32 ${y} H40`}
        />

        <ul className="grid auto-rows-fr divide-y divide-hairline">
          {providers.map((provider) => (
            <li key={provider.id} className="flex min-h-[4.75rem]">
              <ProviderRow
                provider={provider}
                isAuthenticated={isAuthenticated}
                isLinked={linkedProviders.includes(provider.id)}
                isPrimary={provider.id === primaryProvider}
                isPending={provider.id === pendingProvider}
                disabled={disabled}
                onSelect={onSelect}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

type ProviderRowProps = {
  provider: Provider;
  isAuthenticated: boolean;
  isLinked: boolean;
  isPrimary: boolean;
  isPending: boolean;
  disabled: boolean;
  onSelect: (providerId: string) => void;
};

function ProviderRow({
  provider: { id, name, Icon, iconClassName = "" },
  isAuthenticated,
  isLinked,
  isPrimary,
  isPending,
  disabled,
  onSelect,
}: ProviderRowProps) {
  const icon = (
    <span
      aria-hidden
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors duration-150 motion-reduce:transition-none ${
        isLinked
          ? "border-accent"
          : "border-dashed border-unlinked group-enabled:group-hover:border-accent"
      }`}
    >
      <Icon size={20} className={iconClassName} />
    </span>
  );

  if (isLinked) {
    return (
      <div className="flex flex-1 items-center gap-4">
        {icon}
        <span className="min-w-0 flex-1 leading-5">
          <span className="block text-[15px] font-medium">{name}</span>
          <span className="block text-[13px] text-ink-muted">
            {isPrimary ? "Created this user" : "Added to this user"}
          </span>
        </span>
        <span className="flex items-center gap-1.5 text-sm font-medium text-accent">
          <FiCheck aria-hidden size={16} />
          Linked
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(id)}
      className={`focus-ring group flex flex-1 items-center gap-4 text-left transition-opacity duration-150 motion-reduce:transition-none ${
        disabled && !isPending ? "opacity-50" : ""
      }`}
    >
      {icon}
      <span className="min-w-0 flex-1 text-[15px] font-medium transition-colors duration-150 group-enabled:group-hover:text-accent motion-reduce:transition-none">
        {isPending
          ? `Opening ${name}…`
          : isAuthenticated
          ? `Link ${name}`
          : `Sign in with ${name}`}
      </span>
      {isPending ? (
        <FiLoader
          aria-hidden
          size={18}
          className="shrink-0 animate-spin text-accent motion-reduce:animate-none"
        />
      ) : (
        <FiArrowRight
          aria-hidden
          size={18}
          className="shrink-0 text-ink-muted transition duration-150 group-enabled:group-hover:translate-x-1 group-enabled:group-hover:text-accent motion-reduce:transform-none motion-reduce:transition-none"
        />
      )}
    </button>
  );
}

const ROW_HEIGHT = 76;

type ConnectorsProps = {
  className: string;
  connectors: { id: string; isLinked: boolean; isNew: boolean }[];
  width: number;
  /** Path from the user to the row whose middle is at `y` */
  getPath: (y: number, height: number) => string;
};

/** Stretches to the height of the provider rows, so each line ends mid-row */
function Connectors({
  className,
  connectors,
  width,
  getPath,
}: ConnectorsProps) {
  const height = connectors.length * ROW_HEIGHT;
  const lines = connectors.map((connector, index) => ({
    ...connector,
    d: getPath((index + 0.5) * ROW_HEIGHT, height),
  }));
  // Solid lines go last, on top of the dashed ones they share a path with
  const ordered = [
    ...lines.filter(({ isLinked }) => !isLinked),
    ...lines.filter(({ isLinked }) => isLinked),
  ];

  return (
    <div className={`relative ${className}`} aria-hidden>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        fill="none"
        strokeWidth={1.5}
      >
        {ordered.map(({ id, d, isLinked, isNew }) => (
          <path
            key={id}
            d={d}
            vectorEffect="non-scaling-stroke"
            strokeDasharray={isLinked ? undefined : "3 5"}
            className={`${isLinked ? "stroke-accent" : "stroke-unlinked"} ${
              isLinked && isNew
                ? "animate-connect motion-reduce:animate-none"
                : ""
            }`}
          />
        ))}
      </svg>
    </div>
  );
}
