import React, { useState, useEffect } from 'react';
import { Calendar, Users, Baby, User, Plus, Trash2, AlertCircle } from 'lucide-react';

const DaycareEnrollmentCalendar = () => {
  const [children, setChildren] = useState([]);
  const [newChild, setNewChild] = useState({ name: '', birthDate: '' });
  const [showForm, setShowForm] = useState(false);

  // Calculate age in months
  const calculateAgeInMonths = (birthDate) => {
    const birth = new Date(birthDate);
    const today = new Date();
    const monthsDiff = (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth());
    return monthsDiff;
  };

  // Get category based on age
  const getCategory = (birthDate) => {
    const ageInMonths = calculateAgeInMonths(birthDate);
    return ageInMonths < 36 ? 'infant' : 'toddler';
  };

  // Calculate when a child will transition from infant to toddler
  const getTransitionDate = (birthDate) => {
    const birth = new Date(birthDate);
    const transitionDate = new Date(birth);
    transitionDate.setMonth(transitionDate.getMonth() + 36);
    return transitionDate;
  };

  // Get current capacity status
  const getCapacityStatus = () => {
    const infants = children.filter(child => getCategory(child.birthDate) === 'infant');
    const toddlers = children.filter(child => getCategory(child.birthDate) === 'toddler');
    
    return {
      infants: {
        current: infants.length,
        max: 3,
        available: 3 - infants.length
      },
      toddlers: {
        current: toddlers.length,
        max: 5,
        available: 5 - toddlers.length
      },
      total: {
        current: children.length,
        max: 8,
        available: 8 - children.length
      }
    };
  };

  // Calculate next vacancy dates
  const getNextVacancies = () => {
    const capacity = getCapacityStatus();
    const today = new Date();
    
    // If there are current vacancies
    if (capacity.infants.available > 0 || capacity.toddlers.available > 0) {
      return {
        infant: capacity.infants.available > 0 ? today : null,
        toddler: capacity.toddlers.available > 0 ? today : null
      };
    }

    // Calculate future vacancies based on transitions
    const infantsWhoWillTransition = children
      .filter(child => getCategory(child.birthDate) === 'infant')
      .map(child => ({
        ...child,
        transitionDate: getTransitionDate(child.birthDate)
      }))
      .filter(child => child.transitionDate > today)
      .sort((a, b) => a.transitionDate - b.transitionDate);

    const nextInfantVacancy = infantsWhoWillTransition.length > 0 ? infantsWhoWillTransition[0].transitionDate : null;
    
    // For toddler vacancies, we need to consider if transitioning infants will fill toddler spots
    let nextToddlerVacancy = null;
    if (capacity.toddlers.available > 0) {
      nextToddlerVacancy = today;
    } else if (infantsWhoWillTransition.length > 0) {
      // If infants transition but toddler section is full, no immediate vacancy
      nextToddlerVacancy = null;
    }

    return {
      infant: nextInfantVacancy,
      toddler: nextToddlerVacancy
    };
  };

  const addChild = () => {
    if (newChild.name && newChild.birthDate) {
      const capacity = getCapacityStatus();
      const category = getCategory(newChild.birthDate);
      
      // Check if we can add this child
      if (capacity.total.available <= 0) {
        alert('Daycare is at maximum capacity (8 children)');
        return;
      }
      
      if (category === 'infant' && capacity.infants.available <= 0) {
        alert('Infant section is at maximum capacity (3 infants)');
        return;
      }
      
      if (category === 'toddler' && capacity.toddlers.available <= 0) {
        alert('Toddler section is at maximum capacity (5 toddlers)');
        return;
      }

      setChildren([...children, { ...newChild, id: Date.now() }]);
      setNewChild({ name: '', birthDate: '' });
      setShowForm(false);
    }
  };

  const removeChild = (id) => {
    setChildren(children.filter(child => child.id !== id));
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const capacity = getCapacityStatus();
  const vacancies = getNextVacancies();

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Calendar className="text-blue-600" />
          Young Stars Childcare - Kelowna
        </h1>
        <p className="text-gray-600">Enrollment Calendar & Capacity Management</p>
      </div>

      {/* Capacity Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-blue-800 flex items-center gap-2">
              <Baby size={20} />
              Infants (0-35 months)
            </h3>
            <span className="text-sm text-blue-600">
              {capacity.infants.current}/{capacity.infants.max}
            </span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(capacity.infants.current / capacity.infants.max) * 100}%` }}
            />
          </div>
          <p className="text-sm text-blue-700 mt-1">
            {capacity.infants.available} spots available
          </p>
        </div>

        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-green-800 flex items-center gap-2">
              <User size={20} />
              Toddlers (36+ months)
            </h3>
            <span className="text-sm text-green-600">
              {capacity.toddlers.current}/{capacity.toddlers.max}
            </span>
          </div>
          <div className="w-full bg-green-200 rounded-full h-2">
            <div 
              className="bg-green-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(capacity.toddlers.current / capacity.toddlers.max) * 100}%` }}
            />
          </div>
          <p className="text-sm text-green-700 mt-1">
            {capacity.toddlers.available} spots available
          </p>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-purple-800 flex items-center gap-2">
              <Users size={20} />
              Total Capacity
            </h3>
            <span className="text-sm text-purple-600">
              {capacity.total.current}/{capacity.total.max}
            </span>
          </div>
          <div className="w-full bg-purple-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(capacity.total.current / capacity.total.max) * 100}%` }}
            />
          </div>
          <p className="text-sm text-purple-700 mt-1">
            {capacity.total.available} spots available
          </p>
        </div>
      </div>

      {/* Next Vacancy Information */}
      <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 mb-8">
        <h3 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
          <AlertCircle size={20} />
          Next Vacancy Dates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-amber-700">Infant Spot (0-35 months)</h4>
            <p className="text-amber-600">
              {vacancies.infant 
                ? (vacancies.infant.toDateString() === new Date().toDateString() 
                  ? "Available Now" 
                  : `Available: ${formatDate(vacancies.infant)}`)
                : "No upcoming vacancies"}
            </p>
          </div>
          <div>
            <h4 className="font-medium text-amber-700">Toddler Spot (36+ months)</h4>
            <p className="text-amber-600">
              {vacancies.toddler 
                ? (vacancies.toddler.toDateString() === new Date().toDateString() 
                  ? "Available Now" 
                  : `Available: ${formatDate(vacancies.toddler)}`)
                : "No upcoming vacancies"}
            </p>
          </div>
        </div>
      </div>

      {/* Add Child Form */}
      <div className="mb-8">
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={20} />
          Add Child
        </button>

        {showForm && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Child's Name"
                value={newChild.name}
                onChange={(e) => setNewChild({ ...newChild, name: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="date"
                value={newChild.birthDate}
                onChange={(e) => setNewChild({ ...newChild, birthDate: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={addChild}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Add Child
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Children by Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Infants Section */}
        <div className="bg-blue-50 rounded-lg border border-blue-200">
          <div className="p-4 border-b border-blue-200">
            <h3 className="font-semibold text-blue-800 flex items-center gap-2">
              <Baby size={20} />
              Infants (0-35 months)
              <span className="ml-auto text-sm bg-blue-200 px-2 py-1 rounded">
                {children.filter(child => getCategory(child.birthDate) === 'infant').length}/3
              </span>
            </h3>
          </div>
          <div className="p-4">
            {children.filter(child => getCategory(child.birthDate) === 'infant').length === 0 ? (
              <p className="text-blue-600 text-center py-4">No infants enrolled</p>
            ) : (
              <div className="space-y-3">
                {children
                  .filter(child => getCategory(child.birthDate) === 'infant')
                  .sort((a, b) => new Date(a.birthDate) - new Date(b.birthDate))
                  .map((child) => {
                    const ageInMonths = calculateAgeInMonths(child.birthDate);
                    const transitionDate = getTransitionDate(child.birthDate);
                    
                    return (
                      <div key={child.id} className="bg-white p-3 rounded-lg border border-blue-100 hover:border-blue-300 transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-800">{child.name}</h4>
                            <p className="text-sm text-gray-600">
                              {ageInMonths} months old
                            </p>
                            <p className="text-xs text-amber-600">
                              Transitions: {formatDate(transitionDate)}
                            </p>
                          </div>
                          <button
                            onClick={() => removeChild(child.id)}
                            className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Toddlers Section */}
        <div className="bg-green-50 rounded-lg border border-green-200">
          <div className="p-4 border-b border-green-200">
            <h3 className="font-semibold text-green-800 flex items-center gap-2">
              <User size={20} />
              Toddlers (36+ months)
              <span className="ml-auto text-sm bg-green-200 px-2 py-1 rounded">
                {children.filter(child => getCategory(child.birthDate) === 'toddler').length}/5
              </span>
            </h3>
          </div>
          <div className="p-4">
            {children.filter(child => getCategory(child.birthDate) === 'toddler').length === 0 ? (
              <p className="text-green-600 text-center py-4">No toddlers enrolled</p>
            ) : (
              <div className="space-y-3">
                {children
                  .filter(child => getCategory(child.birthDate) === 'toddler')
                  .sort((a, b) => new Date(a.birthDate) - new Date(b.birthDate))
                  .map((child) => {
                    const ageInMonths = calculateAgeInMonths(child.birthDate);
                    
                    return (
                      <div key={child.id} className="bg-white p-3 rounded-lg border border-green-100 hover:border-green-300 transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-800">{child.name}</h4>
                            <p className="text-sm text-gray-600">
                              {ageInMonths} months old
                            </p>
                          </div>
                          <button
                            onClick={() => removeChild(child.id)}
                            className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* All Children List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <h3 className="font-semibold text-gray-800 p-4 border-b border-gray-200">
          All Enrolled Children ({children.length})
        </h3>
        
        {children.length === 0 ? (
          <p className="text-gray-500 p-4 text-center">No children enrolled yet</p>
        ) : (
          <div className="divide-y divide-gray-200">
            {children
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((child) => {
              const category = getCategory(child.birthDate);
              const ageInMonths = calculateAgeInMonths(child.birthDate);
              const transitionDate = category === 'infant' ? getTransitionDate(child.birthDate) : null;
              
              return (
                <div key={child.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        category === 'infant' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                      }`}>
                        {category === 'infant' ? <Baby size={16} /> : <User size={16} />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">{child.name}</h4>
                        <p className="text-sm text-gray-600">
                          Born: {new Date(child.birthDate).toLocaleDateString()} 
                          <span className="ml-2">
                            ({ageInMonths} months old - {category})
                          </span>
                        </p>
                        {transitionDate && (
                          <p className="text-xs text-amber-600">
                            Transitions to toddler: {formatDate(transitionDate)}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => removeChild(child.id)}
                      className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DaycareEnrollmentCalendar;