import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const ProjectCard = ({ project }) => {
  const shouldReduce = useReducedMotion();
  const cardRef = useRef(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [5, -5]), {
    stiffness: 130,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 130,
    damping: 20,
  });

  const onMove = (e) => {
    if (shouldReduce || e.pointerType === "touch" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const u = (e.clientX - rect.left) / rect.width;
    const v = (e.clientY - rect.top) / rect.height;
    rawX.set(u - 0.5);
    rawY.set(v - 0.5);
    cardRef.current.style.setProperty("--light-x", `${u * 100}%`);
    cardRef.current.style.setProperty("--light-y", `${v * 100}%`);
  };

  const onLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={
        shouldReduce
          ? {}
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: "preserve-3d",
            }
      }
      whileHover={shouldReduce ? undefined : { scale: 1.008, y: -2 }}
      transition={{ type: "spring", stiffness: 200, damping: 24 }}
      className="group liquid-surface relative flex flex-col md:flex-row gap-6 md:gap-12 p-6 md:p-8 my-5 overflow-hidden"
    >
      <div className="relative text-sm font-medium text-light-textMuted dark:text-dark-textMuted w-12 shrink-0 pt-1">
        {project.id}
      </div>

      <div className="relative flex-1 space-y-4">
        <h3 className="text-2xl font-semibold tracking-tight group-hover:-translate-y-0.5 transition-transform duration-300">
          {project.name}
        </h3>
        <p className="text-light-textMuted dark:text-dark-textMuted leading-relaxed max-w-2xl">
          {project.description}
        </p>
        <div className="text-xs font-medium uppercase tracking-wider text-light-text dark:text-dark-text pt-2">
          {project.tech}
        </div>
      </div>

      <div className="relative flex items-start gap-6 pt-1">
        <a
          href={project.github}
          className="text-sm font-medium flex items-center gap-1 hover:text-light-textMuted dark:hover:text-dark-textMuted transition-colors underline-offset-4 hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub{" "}
          <ArrowUpRight
            size={14}
            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
          />
        </a>
        <a
          href={project.demo}
          className="text-sm font-medium flex items-center gap-1 hover:text-light-textMuted dark:hover:text-dark-textMuted transition-colors underline-offset-4 hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Live Demo{" "}
          <ArrowUpRight
            size={14}
            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
          />
        </a>
      </div>
    </motion.div>
  );
};

export default ProjectCard;
