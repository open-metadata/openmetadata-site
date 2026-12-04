import CustomerChallenges from "@/components/CustomerCaseStudy/CustomerChallenges";
import CustomerHeader from "@/components/CustomerCaseStudy/CustomerHeader";
import CustomerTestimonial from "@/components/CustomerCaseStudy/CustomerTestimonial";
import MoreCaseStudies from "@/components/CustomerCaseStudy/MoreCaseStudies";
import FooterDev from "@/components/FooterDev/FooterDev";
import ParamLink from "@/components/ParamLink";
import {
    CARREFOUR_CUSTOMER_CHALLENGES,
    CARREFOUR_CUSTOMER_HEADER,
    CARREFOUR_CUSTOMER_HIGHLIGHTS,
    CARREFOUR_CUSTOMER_TESTIMONIAL,
} from "@/constants/CarrefourCustomer.constants";

const CarrefourCaseStudyPage = () => {
    return (
        <>
            <div>
                <div className="mt-9 md:mt-16">
                    <CustomerHeader
                        customerHeader={CARREFOUR_CUSTOMER_HEADER}
                        highlights={CARREFOUR_CUSTOMER_HIGHLIGHTS}
                    />
                    <CustomerTestimonial testimonial={CARREFOUR_CUSTOMER_TESTIMONIAL} />
                    <CustomerChallenges data={CARREFOUR_CUSTOMER_CHALLENGES} />
                    <div className="max-w-[800px] px-4 mx-auto font-bold mb-16 border-l-4">
                        <em>With thanks to the Carrefour Brazil data platform and governance team — Brenda Barcelos, Djeizi Erat, Jennifer Evangelista, Kelly Ponzetta, Ronnie Santos, and Vládia Beserra — whose work made this data transformation possible.</em>
                    </div>
                    <div className="max-w-[800px] px-4 mx-auto mb-16 text-[#292929] sm:text-[20px]">
                        Watch the team walk through their OpenMetadata journey in the{" "}
                        <ParamLink
                            href="/resources/webinar/carrefour-brasil-spotlight"
                            className="text-[#7147E8] font-semibold hover:underline"
                        >
                            Carrefour Brasil Community Spotlight
                        </ParamLink>
                        .
                    </div>
                </div>
                <MoreCaseStudies />
                <FooterDev />
            </div>
        </>
    );
};

export default CarrefourCaseStudyPage;