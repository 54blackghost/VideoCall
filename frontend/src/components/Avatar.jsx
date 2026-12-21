// Photo ronde, avec l'initiale du nom si l'image manque
const Avatar = ({ src, name, size = "size-10", online }) => {
  const image = src?.trim();

  return (
    <span className={`relative inline-block shrink-0 ${size}`}>
      <span className="flex size-full items-center justify-center overflow-hidden rounded-full bg-base-300 font-semibold uppercase">
        {image ? (
          <img
            src={image}
            alt=""
            referrerPolicy="no-referrer"
            className="size-full object-cover"
          />
        ) : (
          name?.charAt(0)
        )}
      </span>
      {online && (
        <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-base-200 bg-success" />
      )}
    </span>
  );
};

export default Avatar;
