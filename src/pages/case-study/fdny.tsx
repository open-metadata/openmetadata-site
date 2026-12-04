import CustomerChallenges from "@/components/CustomerCaseStudy/CustomerChallenges";
import CustomerHeader from "@/components/CustomerCaseStudy/CustomerHeader";
import CustomerTestimonial from "@/components/CustomerCaseStudy/CustomerTestimonial";
import MoreCaseStudies from "@/components/CustomerCaseStudy/MoreCaseStudies";
import FooterDev from "@/components/FooterDev/FooterDev";
import {
  FDNY_CUSTOMER_CHALLENGES,
  FDNY_CUSTOMER_HEADER,
  FDNY_CUSTOMER_HIGHLIGHTS,
  FDNY_CUSTOMER_TESTIMONIAL,
} from "@/constants/FdnyCustomer.constants";

export function getServerSideProps({ resolvedUrl }: { resolvedUrl: string }) {
  return {
    props: {
      link: resolvedUrl,
    },
  };
}

const FdnyCaseStudyPage = () => {
  return (
    <>
      <div>
        <div className="mt-20 md:mt-24 lg:mt-32">
          <CustomerHeader
            customerHeader={FDNY_CUSTOMER_HEADER}
            highlights={FDNY_CUSTOMER_HIGHLIGHTS}
          />
          <CustomerTestimonial testimonial={FDNY_CUSTOMER_TESTIMONIAL} />
          <CustomerChallenges data={FDNY_CUSTOMER_CHALLENGES} />
        </div>
        <MoreCaseStudies />
        <FooterDev />
      </div>
    </>
  );
};

export default FdnyCaseStudyPage;
