import { useEffect, useState } from "react";
import "../css/PoemModal.css";
import { Poem } from "./PoemTable";
import { searchByTitle } from "../api/ApiRequests";
import { useParams } from "react-router-dom";

interface PoemModalProps {
    poem: Poem | null;
    onClose: () => void;
}

export default function PoemModal({ poem: initialPoem, onClose }: PoemModalProps) {
    const { title } = useParams();
    const [poem, setPoem] = useState<Poem | null>(initialPoem);
    const [loading, setLoading] = useState(!initialPoem);

    // 💡 State to control the transition: starts visible immediately on mount
    const [isVisible, setIsVisible] = useState(false);
    const [showContent, setShowContent] = useState(false);

    useEffect(() => {
        let timerHandle: number;
        let rafHandle: number;

        // Step A: Immediately apply visibility class to the backdrop (Starts fade-in)
        setIsVisible(true);

        // Step B: Wait 0ms (current stack) + next frame (requestAnimationFrame) to render content
        timerHandle = window.setTimeout(() => {
            rafHandle = window.requestAnimationFrame(() => {
                // 💡 FIX: Now render the content box
                setShowContent(true);
            });
        }, 0);

        return () => {
            window.clearTimeout(timerHandle);
            window.cancelAnimationFrame(rafHandle);
        };

    }, []);

    // 1. Fetch poem if state is empty (e.g., direct link access)
    useEffect(() => {
        if (!initialPoem && title) {
            setLoading(true);
            searchByTitle(title)
                .then((data) => {
                    const p = data[0];
                    setPoem({
                        title: p.title,
                        author: p.author,
                        firstLine: p.lines[0],
                        lines: p.lines
                    });
                })
                .finally(() => setLoading(false));
        }
    }, [title, initialPoem]);

    // 2. Control CSS transition/animation
    useEffect(() => {
        // Triggers the fade-in animation immediately when component mounts
        setIsVisible(true);
    }, []);


    if (!poem) {
        if (loading) {
            return (
                <div className="modal-overlay modal-visible">
                    <div className="modal-content">Loading...</div>
                </div>
            );
        }
        return null; // Component should not render if no poem is available
    }

    return (
        // 💡 Dynamic class application: Uses 'isVisible' state to trigger fade-in
        <div
            className={`modal-overlay ${isVisible ? 'modal-visible' : ''}`}
            onClick={onClose}
        >
            {showContent && (
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                    <button className="modal-close" onClick={onClose}>×</button>
                    <h2 className="modal-title">{poem.title}</h2>
                    <p className="modal-author">by {poem.author}</p>
                    <div className="modal-body">
                        {poem.lines?.map((line, i) => (
                            // Ensure lines are displayed correctly (e.g., using <br/> or a simple map)
                            <p key={i}>{line}</p>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}