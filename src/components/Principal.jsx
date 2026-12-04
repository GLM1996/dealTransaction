import React, { useState } from 'react'
import Formulario from './Formulario'
import MoreOption from './MoreOption';
import { crearDeal, updateDeal } from '../config/funciones';
import { useAppContext } from '../context/AppContext';
import ListarCustomfield from './ListarCustomfield';
import { toast } from 'react-toastify';

export default function Principal({ item }) {

    const { person, context, isLoading, error } = useAppContext();
    const [customFields, setCustomFields] = useState([])
    const [peopleChanges, setPeopleChanges] = useState({});
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        pipeline: '',
        stageId: '',
        price: '',
        projectedCloseDate: '',
    })

    const handleCustom = (custom) => {
        setCustomFields(custom)
    }

    const handleFormData = (form, data) => {
        switch (form) {
            case 1:
                setFormData(prev => ({
                    ...prev,
                    ...data, // merge new fields (e.g. commission, agentSplit, teamSplit)
                }));
                break;
            default:
                break;
        }
    };

    const handlePeopleFieldChange = (name, value, previousValue) => {
        setPeopleChanges(current => ({
            ...current,
            [name]: { value, initialValue: current[name]?.initialValue ?? previousValue ?? '' },
        }));
    };

    const handleSave = async () => {
        if (saving) return;
        if (!formData?.name || !formData?.stageId) {
            toast.warning("Name o Stage incompletos", {
                position: "top-right",
                autoClose: 2000,
            });
            return;
        }

        setSaving(true);
        try {
            const result = item
                ? await updateDeal(formData, person.id, context.user.id, item.id, item, peopleChanges)
                : await crearDeal(formData, person.id, context.user.id, peopleChanges);

            if (result?.success && result.peopleSynced) window.location.reload();
        } finally {
            setSaving(false);
        }
    }

    return (
        <fieldset disabled={saving}>
            <Formulario handleFormData={handleFormData} item={item} />
            <MoreOption handleFormData={handleFormData} onPeopleFieldChange={handlePeopleFieldChange} price={formData?.price} item={item} custom={customFields} />
            <ListarCustomfield handleFormData={handleFormData} onPeopleFieldChange={handlePeopleFieldChange} pipeline={formData?.pipeline} item={item} handleCustom={handleCustom} />

            <div className='d-flex justify-content-center my-1'>
                <button className='btn btn-success' onClick={handleSave}><i className='bi bi-save mx-1'></i>Save</button>
            </div>
        </fieldset>
    )
}
