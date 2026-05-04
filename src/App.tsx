import { useEffect, useState } from "react";

/* ================= UTIL ================= */
function getAllDependencies(formId: string, formMap: any) {
  const visited = new Set<string>();
  const result: string[] = [];

  function dfs(id: string) {
    if (visited.has(id)) return;
    visited.add(id);

    const form = formMap[id];
    if (!form) return;

    form.data?.prerequisites?.forEach((depId: string) => {
      result.push(depId);
      dfs(depId);
    });
  }

  dfs(formId);
  return [...new Set(result)];
}

/* ================= APP ================= */
function App() {
  const [forms, setForms] = useState<any[]>([]);
  const [formMap, setFormMap] = useState<any>({});

  const [selectedForm, setSelectedForm] = useState<any>(null);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [selectedSourceForm, setSelectedSourceForm] = useState<any>(null);

  const [mappings, setMappings] = useState<any>({});

  /* ---------- FETCH ---------- */
  useEffect(() => {
    fetch("http://localhost:3000/api/v1/test/actions/blueprints/test/graph")
      .then((res) => res.json())
      .then((data) => {
        const formNodes = data.nodes.filter(
          (node: any) => node.type === "form"
        );

        const map: any = {};
        formNodes.forEach((f: any) => {
          map[f.id] = f;
        });

        setForms(formNodes);
        setFormMap(map);
      });
  }, []);

  /* ---------- DEPENDENCIES ---------- */
  const directDeps = selectedForm?.data?.prerequisites || [];

  const allDeps = selectedForm
    ? getAllDependencies(selectedForm.id, formMap)
    : [];

  const transitiveDeps = allDeps.filter(
    (id: string) => !directDeps.includes(id)
  );

  /* ---------- MOCK FIELDS ---------- */
  const allowedFields = [
    "email",
    "name",
    "dynamic_checkbox_group",
    "dynamic_object",
    "multi_select"
  ];

  return (
    <>
      {/* ========== MODAL ========== */}
      {selectedField && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h3>Select data for: {selectedField}</h3>

            {/* DIRECT */}
            <h4 style={{ marginTop: "15px" }}>Direct Dependencies:</h4>
            {directDeps.map((id: string) => {
              const form = formMap[id];
              return (
                <div
                  key={id}
                  onClick={() => setSelectedSourceForm(form)}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#f3f4f6")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "white")
                  }
                  style={itemStyle}
                >
                  {form?.data?.name}
                </div>
              );
            })}

            {/* TRANSITIVE */}
            <h4 style={{ marginTop: "15px" }}>Transitive Dependencies:</h4>
            {transitiveDeps.map((id: string) => {
              const form = formMap[id];
              return (
                <div
                  key={id}
                  onClick={() => setSelectedSourceForm(form)}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#f3f4f6")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "white")
                  }
                  style={itemStyle}
                >
                  {form?.data?.name}
                </div>
              );
            })}

            {/* FIELDS */}
            {selectedSourceForm && (
              <>
                <button
                  onClick={() => setSelectedSourceForm(null)}
                  style={primaryBtn}
                >
                  ← Back to Forms
                </button>

                <h4 style={{ marginTop: "15px" }}>
                  Fields in {selectedSourceForm.data.name}:
                </h4>

                {allowedFields.map((field) => (
                  <div
                    key={field}
                    onClick={() => {
                      setMappings((prev: any) => ({
                        ...prev,
                        [selectedField!]: {
                          formName: selectedSourceForm.data.name,
                          field
                        }
                      }));

                      setSelectedField(null);
                      setSelectedSourceForm(null);
                    }}
                    style={fieldStyle}
                  >
                    {field}
                  </div>
                ))}
              </>
            )}

            <button
              onClick={() => {
                setSelectedField(null);
                setSelectedSourceForm(null);
              }}
              style={primaryBtn}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ========== MAIN ========== */}
      <div
        style={{
          background: "#f9fafb",
          minHeight: "100vh",
          padding: "20px"
        }}
      >
        <div style={{ display: "flex", gap: "40px" }}>
          {/* LEFT */}
          <div>
            <h1 style={{ marginBottom: "10px" }}>
              Avantos Journey Builder
            </h1>
            <h2>Forms:</h2>

            {forms.map((form: any) => (
              <div
                key={form.id}
                onClick={() => {
                  setSelectedForm(form);
                  setSelectedSourceForm(null);
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "#f3f4f6")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background =
                    selectedForm?.id === form.id
                      ? "#e0e7ff"
                      : "#ffffff")
                }
                style={{
                  cursor: "pointer",
                  padding: "10px",
                  border: "1px solid #e5e7eb",
                  marginBottom: "8px",
                  borderRadius: "6px",
                  background:
                    selectedForm?.id === form.id
                      ? "#e0e7ff"
                      : "#ffffff",
                  transition: "0.2s"
                }}
              >
                {form.data.name}
              </div>
            ))}
          </div>

          {/* RIGHT */}
          <div
            style={{
              background: "#ffffff",
              padding: "20px",
              borderRadius: "8px",
              border: "1px solid #e5e7eb",
              minWidth: "300px"
            }}
          >
            {selectedForm && (
              <>
                <h2>Selected Form:</h2>
                <h3>{selectedForm.data.name}</h3>

                <h3>Fields:</h3>

                {[
                  "dynamic_checkbox_group",
                  "dynamic_object",
                  "email"
                ].map((field) => (
                  <div
                    key={field}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px",
                      border: "1px dashed #d1d5db",
                      borderRadius: "6px",
                      marginBottom: "8px",
                      background: "#fafafa"
                    }}
                  >
                    <span
                      style={{ cursor: "pointer", fontWeight: 500 }}
                      onClick={() => setSelectedField(field)}
                    >
                      {field}
                    </span>

                    {mappings[field] && (
                      <span
                        style={{
                          fontSize: "14px",
                          color: "#374151"
                        }}
                      >
                        {mappings[field].formName}.
                        {mappings[field].field}

                        <button
                          onClick={() => {
                            setMappings((prev: any) => {
                              const copy = { ...prev };
                              delete copy[field];
                              return copy;
                            });
                          }}
                          style={{
                            marginLeft: "10px",
                            cursor: "pointer",
                            color: "#ef4444",
                            border: "none",
                            background: "transparent",
                            fontSize: "14px"
                          }}
                        >
                          ❌
                        </button>
                      </span>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/* ================= STYLES ================= */

const overlayStyle = {
  position: "fixed" as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0,0,0,0.5)"
};

const modalStyle: React.CSSProperties = {
  background: "white",
  padding: "20px",
  margin: "40px auto",
  width: "420px",
  maxHeight: "80vh",
  overflowY: "auto",
  borderRadius: "8px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
};

const itemStyle = {
  cursor: "pointer",
  padding: "8px",
  border: "1px solid #ddd",
  marginBottom: "6px",
  borderRadius: "4px",
  transition: "0.2s"
};

const fieldStyle = {
  cursor: "pointer",
  padding: "6px",
  border: "1px dashed gray",
  marginBottom: "5px"
};

const primaryBtn = {
  background: "#2563eb",
  color: "white",
  border: "none",
  padding: "6px 12px",
  borderRadius: "4px",
  cursor: "pointer",
  marginTop: "10px"
};

export default App;