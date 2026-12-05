import { FormField } from "../../shared/FormField.jsx";
import { maxRows, newDepartment, newPosition } from "./campaignForm.js";

const details = [
  { field: "title", label: "Tên chiến dịch", maxLength: 120 },
  { field: "description", label: "Mô tả chiến dịch", maxLength: 2000, as: "textarea" },
  { field: "instructions", label: "Hướng dẫn ứng tuyển", maxLength: 2000, as: "textarea" },
];
const positionFields = [
  { field: "title", label: "Tên vị trí", maxLength: 120 },
  { field: "quota", label: "Chỉ tiêu", type: "number", min: 1, max: 500, step: 1 },
  { field: "description", label: "Mô tả vị trí", maxLength: 2000, as: "textarea" },
  { field: "requirements", label: "Yêu cầu", maxLength: 2000, as: "textarea" },
];

function EditorField({ value, update, field, errors, prefix = "", ...props }) {
  const path = prefix + field;
  return (
    <FormField
      {...props}
      id={path}
      name={path}
      value={value[field]}
      error={errors[path]}
      required
      onChange={(event) => update({ ...value, [field]: event.target.value }, path)}
    />
  );
}

function GroupError({ error, id }) {
  return error ? (
    <p className="field-error" id={id} role="alert">
      {error}
    </p>
  ) : null;
}

function Positions({ department, group, errors, update }) {
  const positionPath = `${group}.positions`;
  const positions = department.positions;
  function setPositions(next, field = positionPath) {
    update({ ...department, positions: next }, field);
  }
  return (
    <div aria-describedby={errors[positionPath] ? `${positionPath}-error` : undefined}>
      <GroupError error={errors[positionPath]} id={`${positionPath}-error`} />
      {positions.map((position, index) => (
        <section className="campaign-editor__position" key={position.key}>
          <div className="campaign-editor__row-heading">
            <h4>{position.title || `Vị trí ${index + 1}`}</h4>
            <button
              type="button"
              className="button button--quiet"
              aria-label={`Xóa vị trí ${position.title || index + 1}`}
              onClick={() => setPositions(positions.filter((_, current) => current !== index))}
            >
              Xóa vị trí
            </button>
          </div>
          <div className="campaign-editor__grid">
            {positionFields.map((descriptor) => (
              <EditorField
                key={descriptor.field}
                {...descriptor}
                value={position}
                errors={errors}
                prefix={`${positionPath}.${index}.`}
                update={(next, field) =>
                  setPositions(
                    positions.map((row, current) => (current === index ? next : row)),
                    field,
                  )
                }
              />
            ))}
          </div>
        </section>
      ))}
      <button
        className="button button--quiet"
        type="button"
        disabled={positions.length >= maxRows}
        onClick={() => setPositions([...positions, newPosition()])}
      >
        Thêm vị trí
      </button>
    </div>
  );
}

export default function CampaignFields({ form, errors, update }) {
  const departments = form.departments;
  function setDepartments(next, field = "departments") {
    update({ ...form, departments: next }, field);
  }
  return (
    <>
      <section className="campaign-editor__section">
        <h2>Thông tin chiến dịch</h2>
        {details.map((descriptor) => (
          <EditorField
            key={descriptor.field}
            {...descriptor}
            value={form}
            update={update}
            errors={errors}
          />
        ))}
        <div className="campaign-editor__grid">
          <EditorField
            label="Ngày mở hồ sơ"
            field="opensOn"
            type="date"
            value={form}
            update={update}
            errors={errors}
          />
          <EditorField
            label="Ngày đóng hồ sơ"
            field="closesOn"
            type="date"
            value={form}
            update={update}
            errors={errors}
          />
        </div>
      </section>
      <section
        className="campaign-editor__section"
        aria-describedby={errors.departments ? "departments-error" : undefined}
      >
        <h2>Phòng ban và vị trí</h2>
        <GroupError error={errors.departments} id="departments-error" />
        {departments.map((department, index) => {
          const group = `departments.${index}`;
          const updateDepartment = (next, field) =>
            setDepartments(
              departments.map((row, current) => (current === index ? next : row)),
              field,
            );
          return (
            <section className="campaign-editor__department" key={department.key}>
              <div className="campaign-editor__row-heading">
                <h3>{department.name || `Phòng ban ${index + 1}`}</h3>
                <button
                  type="button"
                  className="button button--quiet"
                  aria-label={`Xóa phòng ban ${department.name || index + 1}`}
                  onClick={() =>
                    setDepartments(departments.filter((_, current) => current !== index))
                  }
                >
                  Xóa phòng ban
                </button>
              </div>
              <EditorField
                label="Tên phòng ban"
                field="name"
                maxLength={120}
                value={department}
                update={updateDepartment}
                prefix={`${group}.`}
                errors={errors}
              />
              <Positions
                department={department}
                group={group}
                errors={errors}
                update={updateDepartment}
              />
            </section>
          );
        })}
        <button
          className="button button--quiet"
          type="button"
          disabled={departments.length >= maxRows}
          onClick={() => setDepartments([...departments, newDepartment()])}
        >
          Thêm phòng ban
        </button>
      </section>
    </>
  );
}
