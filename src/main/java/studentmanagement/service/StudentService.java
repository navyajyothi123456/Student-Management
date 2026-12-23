
package studentmanagement.service;

import studentmanagement.entity.Student;
import studentmanagement.repository.StudentRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    // Get all students
    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    // Add student
    public Student addStudent(Student student) {
        student.setId(null);
        return repository.save(student);
    }

    // Update student
    public Student updateStudent(Long id, Student student) {

        Student existing = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Student not found"
            ));

        existing.setName(student.getName());
        existing.setEmail(student.getEmail());
        existing.setCourse(student.getCourse());
        existing.setPhone(student.getPhone());

        return repository.save(existing);
    }

    // Delete student
    public void deleteStudent(Long id) {

        if (!repository.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Student not found"
            );
        }

        repository.deleteById(id);
    }
}
