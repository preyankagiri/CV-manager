import { useDispatch, useSelector } from "react-redux";
import { setStatus, setTechnology, setLevel } from "../search/searchSlice"; // ✅ FIX 1: added setLevel

const Filters = () => {
    const dispatch = useDispatch();
    const { technology, status, level } = useSelector(state => state.search);

    return (
        <div>
            <div className="grid grid-cols-4 gap-4 mb-6 bg-white p-4 rounded-lg shadow">

                {/* Technology */}
                <select
                    value={technology}
                    onChange={e => dispatch(setTechnology(e.target.value))}
                    className="border p-2 rounded border-gray-700"
                >
                    <option value="">All Technologies</option>
                    <option value="React JS">React</option>
                    <option value="Node.js">Node.js</option>
                    <option value="DevOps">DevOps</option>
                    <option value="QA">QA</option>
                    <option value="Vue.js">Vue.js</option>
                    <option value="Python">Python</option>
                    <option value="Dot Net">Dot Net</option>
                    <option value="Java">Java</option>
                </select>

                {/* Status */}
                <select
                    value={status}
                    onChange={e => dispatch(setStatus(e.target.value))}
                    className="border p-2 rounded border-gray-700"
                >
                    <option value="">All Status</option>
                    <option value="hired">Hired</option>
                    <option value="blacklisted">Blacklisted</option>
                    <option value="Approved">Approved</option>
                    <option value="first-interview">First Interview</option>
                </select>

                {/* Level */}
                <select
                    value={level}
                    onChange={e => dispatch(setLevel(e.target.value))}
                    className="border p-2 rounded border-gray-700"
                >
                    <option value="">All Levels</option>
                    <option value="Intern">Intern</option>
                    <option value="Junior">Junior</option>
                    <option value="Mid">Mid</option>
                    <option value="Senior">Senior</option> {/* ✅ FIX 2: capital S */}
                    <option value="Lead">Lead</option>
                </select>

            </div>
        </div>
    );
};

export default Filters;