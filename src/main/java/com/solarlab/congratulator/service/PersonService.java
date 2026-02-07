package com.solarlab.congratulator.service;

import com.solarlab.congratulator.dto.PersonRequest;
import com.solarlab.congratulator.dto.PersonResponse;
import com.solarlab.congratulator.entity.Person;
import com.solarlab.congratulator.repository.PersonRepository;
import com.solarlab.congratulator.util.BirthdayUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PersonService {

    private final PersonRepository repo;
    private final PhotoStorageService photoStorage;

    public List<PersonResponse> getAll() {
        LocalDate today = LocalDate.now();
        return repo.findAll().stream()
                .map(p -> toResponse(p, today))
                .sorted(Comparator.comparing(PersonResponse::getNextBirthday))
                .toList();
    }

    public List<PersonResponse> getUpcoming(int days) {
        LocalDate today = LocalDate.now();
        return repo.findAll().stream()
                .map(p -> toResponse(p, today))
                .filter(r -> r.getDaysUntil() >= 0 && r.getDaysUntil() <= days)
                .sorted(Comparator.comparing(PersonResponse::getDaysUntil))
                .toList();
    }

    public PersonResponse getById(long id) {
        return toResponse(find(id), LocalDate.now());
    }

    public PersonResponse create(PersonRequest req) {
        Person p = Person.builder()
                .fullName(req.getFullName().trim())
                .birthDate(req.getBirthDate())
                .email(req.getEmail())
                .phone(req.getPhone())
                .build();
        return toResponse(repo.save(p), LocalDate.now());
    }

    public PersonResponse update(long id, PersonRequest req) {
        Person p = find(id);
        p.setFullName(req.getFullName().trim());
        p.setBirthDate(req.getBirthDate());
        p.setEmail(req.getEmail());
        p.setPhone(req.getPhone());
        return toResponse(repo.save(p), LocalDate.now());
    }

    public void delete(long id) {
        Person p = find(id);
        photoStorage.deleteIfExists(p.getPhotoFilename());
        repo.delete(p);
    }

    public PersonResponse uploadPhoto(long id, MultipartFile file) throws IOException {
        Person p = find(id);
        photoStorage.deleteIfExists(p.getPhotoFilename());
        String filename = photoStorage.store(file);
        p.setPhotoFilename(filename);
        return toResponse(repo.save(p), LocalDate.now());
    }

    public PersonResponse deletePhoto(long id) {
        Person p = find(id);
        photoStorage.deleteIfExists(p.getPhotoFilename());
        p.setPhotoFilename(null);
        return toResponse(repo.save(p), LocalDate.now());
    }

    private Person find(long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Person id=" + id + " не найден"));
    }

    private PersonResponse toResponse(Person p, LocalDate today) {
        LocalDate next = BirthdayUtils.nextBirthday(p.getBirthDate(), today);
        long daysUntil = BirthdayUtils.daysUntil(next, today);

        String photoUrl = (p.getPhotoFilename() == null || p.getPhotoFilename().isBlank())
                ? null
                : "/photos/" + p.getPhotoFilename();

        return PersonResponse.builder()
                .id(p.getId())
                .fullName(p.getFullName())
                .birthDate(p.getBirthDate())
                .email(p.getEmail())
                .phone(p.getPhone())
                .photoUrl(photoUrl)
                .nextBirthday(next)
                .daysUntil(daysUntil)
                .today(daysUntil == 0)
                .build();
    }

    public static class NotFoundException extends RuntimeException {
        public NotFoundException(String msg) { super(msg); }
    }
}