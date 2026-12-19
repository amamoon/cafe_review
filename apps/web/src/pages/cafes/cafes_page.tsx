import { QueryStatus } from "../../components/query_status.tsx";
import { Stars } from "../../components/stars.tsx";
import { useCafesViewModel, type AddCafeViewModel } from "./cafes_view_model.ts";

export function CafesPage() {
  const vm = useCafesViewModel();

  return (
    <>
      <h1>Cafes</h1>
      <AddCafeForm vm={vm.addCafe} />
      <QueryStatus data={vm.cafes} error={vm.error}>
        {(cafes) =>
          cafes.length === 0 ? (
            <p className="muted">No cafes yet. Add the first one above.</p>
          ) : (
            <div className="grid">
              {cafes.map((c) => (
                <a key={c.id} className="card cafe-card" href={`#/cafe/${c.id}`}>
                  <strong>{c.name}</strong>
                  {c.address && <span className="muted small">{c.address}</span>}
                  <span className="small">
                    {c.avgRating ? (
                      <>
                        <Stars value={Math.round(c.avgRating)} /> {c.avgRating} ·{" "}
                      </>
                    ) : null}
                    {c.reviewCount} review{c.reviewCount === 1 ? "" : "s"}
                  </span>
                </a>
              ))}
            </div>
          )
        }
      </QueryStatus>
    </>
  );
}

interface AddCafeFormProps {
  vm: AddCafeViewModel;
}

function AddCafeForm({ vm }: AddCafeFormProps) {
  if (!vm.preview) {
    return (
      <form className="card" onSubmit={vm.lookUp}>
        <div className="inline-form">
          <input
            placeholder="Paste a Google Maps link to the cafe"
            value={vm.link}
            onChange={(e) => vm.setLink(e.target.value)}
            required
          />
          <button type="submit" disabled={vm.busy}>
            {vm.busy ? "Looking up…" : "Add cafe"}
          </button>
        </div>
        <p className="muted small hint">In Google Maps, open the cafe, tap Share and copy the link.</p>
        {vm.error && <p className="error">{vm.error}</p>}
      </form>
    );
  }

  if (vm.preview.existing) {
    return (
      <div className="card">
        <p>
          <strong>{vm.preview.existing.name}</strong> is already in the list.
        </p>
        <div className="row-start">
          <a className="button" href={`#/cafe/${vm.preview.existing.id}`}>
            Go to it
          </a>
          <button type="button" className="secondary" onClick={vm.reset}>
            Add a different cafe
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={vm.save}>
      <h2>Check the details</h2>
      <label>
        Name
        <input value={vm.name} onChange={(e) => vm.setName(e.target.value)} required autoFocus />
      </label>
      <label>
        Address
        <input
          value={vm.address}
          onChange={(e) => vm.setAddress(e.target.value)}
          placeholder="Couldn't read the address from the link; type it here"
        />
      </label>
      <p className="small">
        <a href={vm.preview.mapsUrl} target="_blank" rel="noreferrer">
          Open in Google Maps ↗
        </a>
      </p>
      {vm.error && <p className="error">{vm.error}</p>}
      <div className="row-start">
        <button type="submit" disabled={vm.busy}>
          Save cafe
        </button>
        <button type="button" className="secondary" onClick={vm.reset}>
          Cancel
        </button>
      </div>
    </form>
  );
}
