const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Course = sequelize.define('Course', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: { msg: 'Название обязательно' } } },
    credits: { type: DataTypes.INTEGER, allowNull: false, validate: { min: { args: [1], msg: 'Кредиты должны быть положительными' } } },
    semester: { type: DataTypes.INTEGER, allowNull: false, validate: { min: { args: [1], msg: 'Семестр от 1 до 8' }, max: { args: [8], msg: 'Семестр от 1 до 8' } } },
    description: { type: DataTypes.TEXT, allowNull: false, validate: { notEmpty: { msg: 'Описание обязательно' } } },
    teacherId: { type: DataTypes.INTEGER, allowNull: false }
});

module.exports = Course;