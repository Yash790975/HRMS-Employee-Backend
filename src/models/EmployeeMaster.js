const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmployeeMaster = sequelize.define('EmployeeMaster', {
  employee_id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true 
  },
  employee_code: {     
    type: DataTypes.STRING(35),
    allowNull: false,
    unique: true
  },
  employee_mobile_number: {
    type: DataTypes.CHAR(15),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true
    }
  },
  alternate_mobile_number: {
    type: DataTypes.CHAR(15),
    allowNull: true
  },
  first_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    },
    get() {
      const rawValue = this.getDataValue('first_name');
      return rawValue ? rawValue.trim() : rawValue;
    }
  },
  middle_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('middle_name');
      return rawValue ? rawValue.trim() : rawValue;
    }
  },
  last_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    },
    get() {
      const rawValue = this.getDataValue('last_name');
      return rawValue ? rawValue.trim() : rawValue;
    }
  },
  gender: {
    type: DataTypes.ENUM('M', 'F'),
    allowNull: false
  },
  birth_place: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  blood_group: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  marital_status: {
    type: DataTypes.ENUM('SINGLE', 'MARRIED'),
    allowNull: false
  },
  spouse_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  aadhaar_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  pan_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  personal_email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
      notEmpty: {
        msg: "Personal email is required"
      }
    }
  },
  alternative_email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: true 
    }
  },
  // NEW AUTHENTICATION FIELDS
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: "Password is required"
      }
    }
  },
  masterpasskey: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: { 
      notEmpty: { 
        msg: "masterpasskey is required"
      }
    },
    get() {
      const rawValue = this.getDataValue('masterpasskey');
      return rawValue ? rawValue.trim() : rawValue;
    }
  },
  nationality: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  religion: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  hobbies: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  university_name: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  current_full_address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  current_city: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  current_district: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  current_state: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  current_country: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  current_pin_code: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  permanent_full_address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  permanent_city: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  permanent_district: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  permanent_state: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  permanent_country: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  permanent_pin_code: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  emergency_contact_name1: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  emergency_contact_relationship1: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  emergency_contact_number1: {
    type: DataTypes.STRING(15),
    allowNull: false
  },
  emergency_contact_name2: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  emergency_contact_relationship2: {
    type: DataTypes.STRING(100), 
    allowNull: true
  },
  emergency_contact_number2: {
    type: DataTypes.STRING(15),
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }, 
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }, 
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, { 
  timestamps: false,
  tableName: 'HR_EMPLOYEE_MASTER',
  underscored: true
});

module.exports = EmployeeMaster;






























































// const { DataTypes } = require('sequelize');
// const sequelize = require('../config/database');

// const EmployeeMaster = sequelize.define('EmployeeMaster', {
//   employee_id: {
//     type: DataTypes.BIGINT,
//     autoIncrement: true,
//     primaryKey: true 
//   },
//   employee_code: {     
//     type: DataTypes.STRING(35),
//     allowNull: false,
//     unique: true
//   },
//   employee_mobile_number: {
//     type: DataTypes.CHAR(15),
//     allowNull: false,
//     unique: true,
//     validate: {
//       notEmpty: true
//     }
//   },
//   alternate_mobile_number: {
//     type: DataTypes.CHAR(15),
//     allowNull: true
//   },
//   first_name: {
//     type: DataTypes.STRING(100),
//     allowNull: false,
//     validate: {
//       notEmpty: true
//     }
//   },
//   middle_name: {
//     type: DataTypes.STRING(100),
//     allowNull: true
//   },
//   last_name: {
//     type: DataTypes.STRING(100),
//     allowNull: false,
//     validate: {
//       notEmpty: true
//     }
//   },
//   gender: {
//     type: DataTypes.ENUM('M', 'F'),
//     allowNull: false
//   },
//   birth_place: {
//     type: DataTypes.STRING(100),
//     allowNull: true
//   },
//   date_of_birth: {
//     type: DataTypes.DATEONLY,
//     allowNull: false
//   },
//   age: {
//     type: DataTypes.INTEGER,
//     allowNull: false
//   },
//   blood_group: {
//     type: DataTypes.STRING(10),
//     allowNull: true
//   },
//   marital_status: {
//     type: DataTypes.ENUM('SINGLE', 'MARRIED'),
//     allowNull: false
//   },
//   spouse_name: {
//     type: DataTypes.STRING(100),
//     allowNull: true
//   },
//   aadhaar_number: {
//     type: DataTypes.STRING(20),
//     allowNull: false,
//     unique: true
//   },
//   pan_number: {
//     type: DataTypes.STRING(20),
//     allowNull: false,
//     unique: true
//   },
//   personal_email: {
//     type: DataTypes.STRING(255),
//     allowNull: false,
//     unique: true,
//     validate: {
//       isEmail: true
//     }
//   },
//   alternative_email: {
//     type: DataTypes.STRING(255),
//     allowNull: true,
//     validate: {
//       isEmail: true 
//     }
//   },
//   nationality: {
//     type: DataTypes.STRING(50),
//     allowNull: false
//   },
//   religion: {
//     type: DataTypes.STRING(50),
//     allowNull: true
//   },
//   hobbies: {
//     type: DataTypes.TEXT,
//     allowNull: true
//   },

//   university_name: {
//     type: DataTypes.TEXT,
//     allowNull: true
//   },
  
//   current_full_address: {
//     type: DataTypes.TEXT,
//     allowNull: false
//   },
//   current_city: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   current_district: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   current_state: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   current_country: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   current_pin_code: {
//     type: DataTypes.STRING(10),
//     allowNull: false
//   },
//   permanent_full_address: {
//     type: DataTypes.TEXT,
//     allowNull: false
//   },
//   permanent_city: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   permanent_district: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   permanent_state: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   permanent_country: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   permanent_pin_code: {
//     type: DataTypes.STRING(10),
//     allowNull: false
//   },
//   emergency_contact_name1: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   emergency_contact_relationship1: {
//     type: DataTypes.STRING(100),
//     allowNull: false
//   },
//   emergency_contact_number1: {
//     type: DataTypes.STRING(15),
//     allowNull: false
//   },
//   emergency_contact_name2: {
//     type: DataTypes.STRING(100),
//     allowNull: true
//   },
//   emergency_contact_relationship2: {
//     type: DataTypes.STRING(100), 
//     allowNull: true
//   },
//   emergency_contact_number2: {
//     type: DataTypes.STRING(15),
//     allowNull: true
//   },
//   is_active: {
//     type: DataTypes.BOOLEAN,
//     defaultValue: true
//   }, 
//   created_at: {
//     type: DataTypes.DATE,
//     defaultValue: DataTypes.NOW
//   }, 
//   updated_at: {
//     type: DataTypes.DATE,
//     defaultValue: DataTypes.NOW
//   }
// }, { 
//   timestamps: false,
//   tableName: 'HR_EMPLOYEE_MASTER',
//   // tableName: 'hr_employee_master',
//   underscored: true
// });



// module.exports = EmployeeMaster;













