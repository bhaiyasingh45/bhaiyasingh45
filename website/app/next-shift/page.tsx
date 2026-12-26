import type { Metadata } from "next";
import { allTasks, industries, posterPath, readinessLabels, readinessMeaning, tasksByReadiness, type Readiness } from "../lib/next-shift";
import voices from "../lib/next-shift-voice.json";
import PageTop from "./PageTop";
import styles from "./next-shift.module.css";
import TaskLink from "./TaskLink";

const daily = tasksByReadiness("daily").length;
const title = "The Next Shift: work people repeat today, and what robots could take over";
const description = `${allTasks.length} repeated tasks in ${industries.length} workplaces, shown twice in 3D: done by people on the day shift, and by robots on the next one. ${daily} are already automated somewhere at commercial scale.`;

export const metadata: Metadata = {
  title: "The Next Shift",
  description,
  alternates: { canonical: "/next-shift" },
  openGraph: { title, description, url: "/next-shift", images: [{ url: posterPath("manufacturing", "both"), width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: [posterPath("manufacturing", "both")] },
};

const ownVoice = Object.values(voices).every((clip) => "speaker" in clip && clip.speaker === "owner");

const groups: { value: Readiness; heading: string }[] = [
  { value: "daily", heading: "Machines already do these" },
  { value: "early", heading: "Robots are being tried on these" },
  { value: "projection", heading: "These are still our projection" },
];

export default function NextShiftPage() {
  return (
    <>
      <PageTop />
      <div className="section-wrap">
        <section className={styles.lead}>
          <h2>What we repeat by hand, and what could be automated</h2>
          <p>
            Much of a working day is the same movement, made again: lift, scan, carry, check. This page takes {allTasks.length} of
            those tasks and asks who does them today, what a machine could do next, and what should stay with people.
            For {daily} of them the next shift has already started somewhere.
          </p>
        </section>

        {groups.map(({ value, heading }) => {
          const tasks = tasksByReadiness(value);
          return (
            <section className={styles.group} key={value} aria-labelledby={`group-${value}`}>
              <div className={styles.groupHead}>
                <h2 id={`group-${value}`}>{heading}</h2>
                <p>{tasks.length} of {allTasks.length} tasks. {readinessMeaning[value]}</p>
              </div>
              <ul className={styles.ledger}>
                {tasks.map((task) => (
                  <li key={`${task.industry.slug}-${task.key}`}>
                    <div>
                      <h3><TaskLink slug={task.industry.slug} task={task.key}>{task.title}</TaskLink></h3>
                      <p className={styles.place}>{task.industry.name}</p>
                    </div>
                    <p><b>By hand today</b>{task.today}</p>
                    <p><b>By machine next</b>{task.next}</p>
                    <p><b>Stays with people</b>{task.people}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className={styles.method} id="method">
          <h2>Sources and method</h2>
          <div>
            <h3>How to read the scenes</h3>
            <p>Each workplace is drawn twice from the same angle. The next shift is lit as evening so the two are easy to tell apart. We give no date, because nobody can know how fast each job will change. The tasks were chosen to explain the idea; they are not a sample of the whole economy.</p>
            <h3>What the labels mean</h3>
            <dl>
              {(Object.keys(readinessLabels) as Readiness[]).map((key) => <div key={key}><dt>{readinessLabels[key]}</dt><dd>{readinessMeaning[key]}</dd></div>)}
            </dl>
            <p>Claims were checked against their sources on 25 December 2026. Several figures come from the companies that make or use the robots.</p>
            <h3>What is real</h3>
            <p>The humanoid, the arms, the robot dog and the drone are built from engineering models released under open licences. The people are generic characters moved by recorded human motion; none portrays a real person. The sites, workflows and screen contents are illustrations. The robots shown are not necessarily the ones named in the text, and no maker has endorsed this page. {ownVoice ? "The voice is a computer-made copy of Bhaiya Singh’s own voice, made with permission, reading words we wrote." : "The voice is computer generated, reading words we wrote."} The background music was made in code for this page.</p>
            <h3>Model credits</h3>
            <p>
              People and motion: <a href="https://github.com/microsoft/Microsoft-Rocketbox" target="_blank" rel="noreferrer">Microsoft Rocketbox</a>, © 2020 Microsoft, MIT.
              Humanoid G1: © 2016–2023 HangZhou YuShu Technology (Unitree Robotics), BSD 3-Clause. Arm UR5e: © 2018 ROS Industrial Consortium, BSD 3-Clause.
              Robot dog Spot: © 2021 Clearpath Robotics, BSD 3-Clause. Drone X2: Skydio, Apache 2.0. These four via{" "}
              <a href="https://github.com/google-deepmind/mujoco_menagerie" target="_blank" rel="noreferrer">MuJoCo Menagerie</a>.
              Factory arm KR 210 L150: ROS-Industrial <a href="https://github.com/ros-industrial/kuka_experimental" target="_blank" rel="noreferrer">kuka_experimental</a> contributors, BSD package under an Apache 2.0 repository.
              Meshes were simplified and recoloured. 3D drawing: three.js, MIT. Voice made with {ownVoice ? <a href="https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base" target="_blank" rel="noreferrer">Qwen3-TTS</a> : <a href="https://huggingface.co/hexgrad/Kokoro-82M" target="_blank" rel="noreferrer">Kokoro-82M</a>}, Apache 2.0. <a href="/next-shift/licenses.txt" target="_blank">Full licence texts</a>.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
