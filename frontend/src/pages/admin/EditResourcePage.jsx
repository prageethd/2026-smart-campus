import React from 'react';
import { useParams } from 'react-router-dom';
import AddResourcePage from './AddResourcePage';

const EditResourcePage = () => {
    const { id } = useParams();
    return <AddResourcePage editId={id} />;
};

export default EditResourcePage;
