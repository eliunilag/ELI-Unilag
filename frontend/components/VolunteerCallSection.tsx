import Section from "./Section";
import Button from "./Button";

// "Join the ELi team" on the Our community page. The ELi 4.0 volunteers call
// has closed, so this is a notice rather than an application form; when the
// next call opens, swap the notice copy and point the button at the form.
export default function VolunteerCallSection() {
  return (
    <Section id="volunteer" ariaLabelledBy="volunteer-title" className="about-volunteer">
      <div className="section__head">
        <p className="about-eyebrow">Join the ELi team</p>
        <h2 className="display" id="volunteer-title">
          Volunteer with ELi
        </h2>
      </div>

      <div className="about-volunteer__notice">
        <span className="about-volunteer__stamp" aria-hidden="true">
          Closed
        </span>
        <img className="about-volunteer__sticker" src="/assets/img/hardhat.svg" alt="" />
        <h3 className="about-volunteer__title">The ELi 4.0 volunteers call is closed</h3>
        <p>
          Thank you to everyone who applied. Join the community to hear first when the next call
          opens.
        </p>
        <Button variant="pink" href="#join">
          Join the community
        </Button>
      </div>
    </Section>
  );
}
