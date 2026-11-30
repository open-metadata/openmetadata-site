import YoutubeEmbed from "@/components/common/YouTubeEmbed";

const TyHeader = ({
  header,
  description,
  videoId,
}: {
  header: string;
  description: string;
  videoId: string;
}) => {
  return (
    <div className="text-center lg:text-left xl:col-span-2">
      <p className="uppercase text-[#7147E8] tracking-[0.04em] text-lg font-medium md:font-bold">
        on demand webinar video
      </p>
      <h1 className="text-[#292929] tracking-[-0.02em] font-medium mt-4 mb-3 text-5xl md:text-6xl xl:max-w-[85%]">
        {header}
      </h1>
      <p className="text-[#292929] tracking-[-0.02em] md:text-lg">
        {description}
      </p>
      <YoutubeEmbed videoId={videoId} title={header} className="mt-12" />
    </div>
  );
};

export default TyHeader;
